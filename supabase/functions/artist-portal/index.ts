// Emailed-code login for artists checking their SelassieFest stage request (main-stage/book/).
// Codes go only to addresses already in fs_artist_requests, and every "request" call gets the
// same answer, so the page cannot be used to find out who has written to us.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY")!;
const db = createClient(Deno.env.get("SUPABASE_URL")!, SERVICE_KEY, { auth: { persistSession: false } });
const ORIGINS = ["https://selassiefest.com", "https://www.selassiefest.com"];

const hex = (buf: ArrayBuffer) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
async function hash(value: string) {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", enc.encode(SERVICE_KEY), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return hex(await crypto.subtle.sign("HMAC", key, enc.encode(value)));
}

async function statusFor(email: string) {
  const { data } = await db.from("fs_artist_requests").select("act_name,track,stage,public_note,updated_at,photo_path").eq("email", email).maybeSingle();
  if (!data) return null;
  // The artist's own picture sits in a private bucket; hand out a link that lasts one hour.
  const photo = data.photo_path ? (await db.storage.from("artist-photos").createSignedUrl(data.photo_path, 3600)).data?.signedUrl : undefined;
  return { act: data.act_name, track: data.track, stage: data.stage, note: data.public_note, updated: data.updated_at, photo };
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
  if (!(await statusFor(email))) return;
  const hourAgo = new Date(Date.now() - 3600_000).toISOString();
  const { count, error: countError } = await db.from("fs_artist_codes").select("id", { count: "exact", head: true }).eq("email", email).gte("created_at", hourAgo);
  if (countError || (count ?? 0) >= 3) return;

  // Uniform six digits: reject the top of the 32-bit range so no code is likelier than another.
  const n = new Uint32Array(1);
  do crypto.getRandomValues(n); while (n[0] >= 4_294_000_000);
  const code = String(n[0] % 1_000_000).padStart(6, "0");

  const { error } = await db.from("fs_artist_codes").insert({ email, code_hash: await hash(`${email}:${code}`), expires_at: new Date(Date.now() + 600_000).toISOString() });
  if (error) return console.error("artist-portal: could not store code", error.message);

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: "SelassieFest <hello@selassiefest.com>",
      reply_to: "stephen@selassiefest.com",
      to: email,
      subject: "Your SelassieFest code",
      text: `Greetings,\n\nYour code is ${code}. It lasts 10 minutes.\n\nIf you did not ask for it, you can ignore this email.\n\nRas Tafari Inc.`,
    }),
  });
  if (!res.ok) console.error("artist-portal: email send failed", res.status, await res.text());
}

async function verify(email: string, code: string) {
  const { data: row } = await db.from("fs_artist_codes").select("id,code_hash,attempts")
    .eq("email", email).eq("used", false).gt("expires_at", new Date().toISOString())
    .order("created_at", { ascending: false }).limit(1).maybeSingle();
  if (!row || row.attempts >= 5) return null;

  // Count the attempt first, and only if nobody else counted it meanwhile (stops parallel guessing).
  const match = row.code_hash === (await hash(`${email}:${code}`));
  const { data: claimed } = await db.from("fs_artist_codes").update({ attempts: row.attempts + 1, used: match })
    .eq("id", row.id).eq("attempts", row.attempts).eq("used", false).select("id");
  if (!match || !claimed?.length) return null;

  const token = hex(crypto.getRandomValues(new Uint8Array(32)).buffer);
  const { error } = await db.from("fs_artist_sessions").insert({ token_hash: await hash(token), email, expires_at: new Date(Date.now() + 3600_000).toISOString() });
  return error ? null : { token, status: await statusFor(email) };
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
    if (body.action === "status") {
      const { data: s } = await db.from("fs_artist_sessions").select("email")
        .eq("token_hash", await hash(String(body.token ?? ""))).gt("expires_at", new Date().toISOString()).maybeSingle();
      return s ? reply({ status: await statusFor(s.email) }) : reply({ error: "session" }, 401);
    }
    return reply({ error: "action" }, 400);
  } catch (e) {
    console.error("artist-portal:", e instanceof Error ? e.message : String(e));
    return reply({ error: "server" }, 500);
  }
});
