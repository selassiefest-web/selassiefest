// Emailed-code login for artists checking their SelassieFest stage request (main-stage/book/),
// and for staff moving requests along (main-stage/book/staff/).
// Codes go only to addresses already in fs_artist_requests or in the ARTIST_STAFF_EMAILS secret,
// and every "request" call gets the same answer, so the page cannot be used to find out who has written to us.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY")!;
const db = createClient(Deno.env.get("SUPABASE_URL")!, SERVICE_KEY, { auth: { persistSession: false } });
const ORIGINS = ["https://selassiefest.com", "https://www.selassiefest.com"];
// Comma-separated staff sign-in addresses, set with `supabase secrets set ARTIST_STAFF_EMAILS=...` (never committed).
const STAFF = (Deno.env.get("ARTIST_STAFF_EMAILS") ?? "").split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);
const isStaff = (email: string) => STAFF.includes(email);

const hex = (buf: ArrayBuffer) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
async function hash(value: string) {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", enc.encode(SERVICE_KEY), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return hex(await crypto.subtle.sign("HMAC", key, enc.encode(value)));
}

const signedPhoto = async (path: string | null) =>
  path ? (await db.storage.from("artist-photos").createSignedUrl(path, 3600)).data?.signedUrl : undefined;

// What the artist sees. select("*") so the page keeps working before artist-portal-2.sql adds its columns.
// staff_note, partner_id and source_subject are private and never leave this function for an artist.
const ITEMS = ["act", "epk", "fee", "rider", "set", "contact", "other"];
async function sentFor(id: string) {
  const { data } = await db.from("fs_artist_messages").select("item,body,link,created_at").eq("request_id", id).order("created_at", { ascending: false }).limit(30);
  return data ?? [];
}

// An artist's follow-up, sent from inside their file. Stored for staff, and staff are emailed.
async function artistSend(email: string, b: Record<string, unknown>) {
  const item = String(b.item ?? "");
  const body = String(b.body ?? "").trim().slice(0, 3000);
  let link = String(b.link ?? "").trim().slice(0, 500);
  if (!ITEMS.includes(item)) return { error: "item" };
  if (body.length < 2) return { error: "empty" };
  if (link && !/^https?:\/\/[^\s]+$/i.test(link)) return { error: "link" };
  const { data: row } = await db.from("fs_artist_requests").select("id,act_name").eq("email", email).maybeSingle();
  if (!row) return { error: "none" };
  const since = new Date(Date.now() - 86_400_000).toISOString();
  const { count } = await db.from("fs_artist_messages").select("id", { count: "exact", head: true }).eq("request_id", row.id).gt("created_at", since);
  if ((count ?? 0) >= 20) return { error: "limit" };
  const { error } = await db.from("fs_artist_messages").insert({ request_id: row.id, item, body, link: link || null });
  if (error) { console.error("artist-portal: message not saved", error.message); return { error: "server" }; }
  if (STAFF.length) {
    fetch("https://api.resend.com/emails", {
      method: "POST", headers: { Authorization: `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: "SelassieFest <hello@selassiefest.com>", to: STAFF, reply_to: email,
        subject: `Artist follow-up: ${row.act_name} (${item})`,
        text: `${row.act_name} (${email}) sent a follow-up about "${item}":\n\n${body}${link ? `\n\nLink: ${link}` : ""}\n\nIt is also on the staff board: https://selassiefest.com/main-stage/book/staff/` }),
    }).then(async (r) => { if (!r.ok) console.error("artist-portal: staff notice failed", r.status, await r.text()); }).catch((e) => console.error("artist-portal:", e.message));
  }
  return { ok: true, sent: await sentFor(row.id) };
}

async function staffMessages(b: Record<string, unknown>) {
  const id = String(b.id ?? "");
  const { data } = await db.from("fs_artist_messages").select("id,item,body,link,created_at,handled").eq("request_id", id).order("created_at", { ascending: false }).limit(100);
  await db.from("fs_artist_messages").update({ handled: true }).eq("request_id", id).eq("handled", false);
  return { messages: data ?? [] };
}

async function statusFor(email: string) {
  const { data } = await db.from("fs_artist_requests").select("*").eq("email", email).maybeSingle();
  if (!data) return null;
  return {
    act: data.act_name, track: data.track, stage: data.stage, note: data.public_note, updated: data.updated_at,
    next: data.next_step ?? null, decisionBy: data.decision_by ?? null, received: data.received ?? {}, sent: await sentFor(data.id), photo: await signedPhoto(data.photo_path),
  };
}

// New emailed request (called by the Gmail intake script with a shared secret). Adds the sender at
// stage 1 and never changes a row that exists, so a repeat email cannot move anyone backwards.
async function intake(body: Record<string, unknown>) {
  const email = String(body.email ?? "").trim().toLowerCase().slice(0, 254);
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return false;
  const act = String(body.act ?? "").trim().slice(0, 120) || email.split("@")[0];
  const { error } = await db.from("fs_artist_requests").upsert(
    { email, act_name: act, stage: 1, source_subject: String(body.subject ?? "").slice(0, 200), received_on: String(body.received ?? "").slice(0, 10) || null },
    { onConflict: "email", ignoreDuplicates: true },
  );
  return !error;
}

async function sendCode(email: string) {
  if (!isStaff(email) && !(await statusFor(email))) return;
  const hourAgo = new Date(Date.now() - 3600_000).toISOString();
  const { count, error: countError } = await db.from("fs_artist_codes").select("id", { count: "exact", head: true }).eq("email", email).gte("created_at", hourAgo);
  if (countError || (count ?? 0) >= 8) return;

  // Uniform six digits: reject the top of the 32-bit range so no code is likelier than another.
  const n = new Uint32Array(1);
  do crypto.getRandomValues(n); while (n[0] >= 4_294_000_000);
  const code = String(n[0] % 1_000_000).padStart(6, "0");

  const { error } = await db.from("fs_artist_codes").insert({ email, code_hash: await hash(`${email}:${code}`), expires_at: new Date(Date.now() + 1_800_000).toISOString() });
  if (error) return console.error("artist-portal: could not store code", error.message);

  const link = `https://selassiefest.com/main-stage/book/#e=${encodeURIComponent(email)}&c=${code}`;
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: "SelassieFest <hello@selassiefest.com>",
      reply_to: "stephen@selassiefest.com",
      to: email,
      subject: "Your SelassieFest code",
      text: `Greetings,\n\nOpen your file: ${link}\n\nOr type this code on the page: ${code}. It lasts 30 minutes.\n\nIf you did not ask for it, you can ignore this email.\n\nRas Tafari Inc.`,
      html: `<div style="font-family:Arial,sans-serif;font-size:16px;color:#111;max-width:480px"><p>Greetings,</p><p>Press the button to open your SelassieFest artist file.</p><p style="margin:24px 0"><a href="${link}" style="background:#d2292d;color:#fff;text-decoration:none;font-weight:bold;padding:14px 26px;display:inline-block;border-radius:3px">Open my file</a></p><p>Or type this code on the page: <b style="font-size:20px;letter-spacing:2px">${code}</b><br>It lasts 30 minutes.</p><p style="color:#555;font-size:14px">If you did not ask for it, you can ignore this email.</p><p>Ras Tafari Inc.</p></div>`,
    }),
  });
  if (!res.ok) console.error("artist-portal: email send failed", res.status, await res.text());
}

async function verify(email: string, code: string) {
  // Any recent unused code for this address works, not only the newest, so a second request never breaks the first email.
  const { data: rows } = await db.from("fs_artist_codes").select("id,code_hash,attempts")
    .eq("email", email).eq("used", false).gt("expires_at", new Date().toISOString()).lt("attempts", 5)
    .order("created_at", { ascending: false }).limit(6);
  if (!rows?.length) return null;

  const guess = await hash(`${email}:${code}`);
  const hit = rows.find((r) => r.code_hash === guess);
  if (!hit) {
    // Count the miss on every live code (only if nobody counted it meanwhile), so guessing stays capped.
    for (const r of rows) await db.from("fs_artist_codes").update({ attempts: r.attempts + 1 }).eq("id", r.id).eq("attempts", r.attempts);
    return null;
  }
  const { data: claimed } = await db.from("fs_artist_codes").update({ attempts: hit.attempts + 1, used: true })
    .eq("id", hit.id).eq("attempts", hit.attempts).eq("used", false).select("id");
  if (!claimed?.length) return null;

  const staff = isStaff(email);
  const token = hex(crypto.getRandomValues(new Uint8Array(32)).buffer);
  const session: Record<string, unknown> = { token_hash: await hash(token), email, expires_at: new Date(Date.now() + 3600_000).toISOString() };
  if (staff) session.is_staff = true;
  const { error } = await db.from("fs_artist_sessions").insert(session);
  if (error) return null;
  return staff ? { token, staff: true } : { token, status: await statusFor(email) };
}

async function sessionFor(token: unknown) {
  const { data } = await db.from("fs_artist_sessions").select("*")
    .eq("token_hash", await hash(String(token ?? ""))).gt("expires_at", new Date().toISOString()).maybeSingle();
  if (!data) return null;
  // Staff rights need both the session flag and the address still being on the staff list.
  return { email: data.email as string, staff: data.is_staff === true && isStaff(data.email) };
}

// ---------- Staff actions ----------
const STAFF_COLUMNS = "id,email,act_name,track,stage,public_note,next_step,decision_by,staff_note,photo_path,source_subject,received_on,updated_at,stage_changed_at,received";
const text = (v: unknown, max: number) => { const s = String(v ?? "").trim().slice(0, max); return s || null; };
const isDate = (v: unknown) => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v);

async function staffList() {
  const { data, error } = await db.from("fs_artist_requests").select(STAFF_COLUMNS).order("received_on", { ascending: false, nullsFirst: false });
  if (error) throw new Error(error.message);
  const { data: un } = await db.from("fs_artist_messages").select("request_id").eq("handled", false);
  const n: Record<string, number> = {}; for (const m of un ?? []) n[m.request_id] = (n[m.request_id] ?? 0) + 1;
  return Promise.all((data ?? []).map(async (r) => ({ ...r, unread: n[r.id] ?? 0, photo: await signedPhoto(r.photo_path) })));
}

async function staffSave(by: string, b: Record<string, unknown>) {
  const id = String(b.id ?? "");
  const { data: before } = await db.from("fs_artist_requests").select("id,stage").eq("id", id).maybeSingle();
  if (!before) return { error: "not found" };
  const stage = Number(b.stage);
  if (!Number.isInteger(stage) || stage < 1 || stage > 5) return { error: "stage" };
  if (!["local", "visiting", "unset"].includes(String(b.track))) return { error: "track" };
  if (b.decision_by && !isDate(b.decision_by)) return { error: "date" };
  const act = text(b.act_name, 120);
  if (!act) return { error: "act" };
  const { error } = await db.from("fs_artist_requests").update({
    act_name: act, track: b.track, stage,
    public_note: text(b.public_note, 600), next_step: text(b.next_step, 300),
    decision_by: b.decision_by || null, staff_note: text(b.staff_note, 4000),
  }).eq("id", id);
  if (error) return { error: error.message };
  if (before.stage !== stage) {
    await db.from("fs_artist_stage_log").insert({ request_id: id, from_stage: before.stage, to_stage: stage, changed_by: by });
  }
  return { ok: true };
}

async function staffAdd(by: string, b: Record<string, unknown>) {
  const email = String(b.email ?? "").trim().toLowerCase().slice(0, 254);
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return { error: "email" };
  const act = text(b.act_name, 120);
  if (!act) return { error: "act" };
  const track = ["local", "visiting", "unset"].includes(String(b.track)) ? b.track : "unset";
  const { data, error } = await db.from("fs_artist_requests")
    .insert({ email, act_name: act, track, stage: 1, received_on: isDate(b.received_on) ? b.received_on : new Date().toISOString().slice(0, 10) })
    .select("id").single();
  if (error) return { error: error.code === "23505" ? "That email is already on the list." : error.message };
  await db.from("fs_artist_stage_log").insert({ request_id: data.id, from_stage: null, to_stage: 1, changed_by: by });
  return { ok: true, id: data.id };
}

const PHOTO_TYPES: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
async function staffPhoto(b: Record<string, unknown>) {
  const id = String(b.id ?? "");
  const ext = PHOTO_TYPES[String(b.type ?? "")];
  if (!ext) return { error: "Use a JPEG, PNG or WebP picture." };
  const bytes = Uint8Array.from(atob(String(b.data ?? "")), (c) => c.charCodeAt(0));
  if (!bytes.length || bytes.length > 4_000_000) return { error: "The picture must be under 4 MB." };
  const { data: row } = await db.from("fs_artist_requests").select("id,photo_path").eq("id", id).maybeSingle();
  if (!row) return { error: "not found" };
  const path = `${id}/${crypto.randomUUID()}.${ext}`;
  const up = await db.storage.from("artist-photos").upload(path, bytes, { contentType: String(b.type), upsert: false });
  if (up.error) return { error: up.error.message };
  const { error } = await db.from("fs_artist_requests").update({ photo_path: path }).eq("id", id);
  if (error) return { error: error.message };
  if (row.photo_path) await db.storage.from("artist-photos").remove([row.photo_path]);
  return { ok: true };
}

async function staffHistory(b: Record<string, unknown>) {
  const { data } = await db.from("fs_artist_stage_log").select("from_stage,to_stage,changed_by,changed_at")
    .eq("request_id", String(b.id ?? "")).order("changed_at", { ascending: false }).limit(50);
  return { history: data ?? [] };
}

Deno.serve(async (req) => {
  const origin = req.headers.get("origin") ?? "";
  const headers = {
    "Access-Control-Allow-Origin": ORIGINS.includes(origin) ? origin : ORIGINS[0],
    "Access-Control-Allow-Headers": "content-type, apikey, authorization",
    "Content-Type": "application/json",
    Vary: "Origin",
  };
  const reply = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers });
  if (req.method === "OPTIONS") return new Response(null, { headers });
  if (req.method !== "POST") return reply({ error: "method" }, 405);

  try {
    const body = await req.json();
    if (body.action === "intake") {
      const secret = Deno.env.get("ARTIST_INTAKE_SECRET");
      if (!secret || req.headers.get("x-intake-secret") !== secret) return reply({ error: "forbidden" }, 403);
      return reply({ ok: await intake(body) });
    }
    const email = String(body.email ?? "").trim().toLowerCase().slice(0, 254);

    if (body.action === "request") {
      const work = sendCode(email).catch((e) => console.error("artist-portal:", e.message));
      // Answer at once so the reply time does not reveal whether the address is on the list.
      // @ts-ignore: EdgeRuntime exists on Supabase
      if (typeof EdgeRuntime !== "undefined") EdgeRuntime.waitUntil(work); else await work;
      return reply({ ok: true });
    }
    if (body.action === "verify") {
      const out = await verify(email, String(body.code ?? ""));
      return out ? reply(out) : reply({ error: "code" }, 401);
    }

    const s = await sessionFor(body.token);
    if (!s) return reply({ error: "session" }, 401);
    if (body.action === "status") {
      if (s.staff) return reply({ staff: true });
      return reply({ status: await statusFor(s.email) });
    }

    if (body.action === "send" && !s.staff) { const o = await artistSend(s.email, body); return reply(o, "error" in o ? 400 : 200); }

    if (!s.staff) return reply({ error: "forbidden" }, 403);
    const out =
      body.action === "staff_list" ? { requests: await staffList() } :
      body.action === "staff_save" ? await staffSave(s.email, body) :
      body.action === "staff_add" ? await staffAdd(s.email, body) :
      body.action === "staff_photo" ? await staffPhoto(body) :
      body.action === "staff_history" ? await staffHistory(body) :
      body.action === "staff_messages" ? await staffMessages(body) :
      null;
    if (!out) return reply({ error: "action" }, 400);
    return reply(out, "error" in out ? 400 : 200);
  } catch (e) {
    console.error("artist-portal:", e instanceof Error ? e.message : String(e));
    return reply({ error: "server" }, 500);
  }
});
