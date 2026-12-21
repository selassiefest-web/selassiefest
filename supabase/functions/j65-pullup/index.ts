// Supabase Edge Function: j65-pullup
// Behind the "I'm pulling up" button on the Jamaica 65 globe. The email is required and is confirmed with a
// 6-digit code (never a link, which mail scanners consume) before the sign-up is saved.
//   { action: "send",    event_id, name, party, show, email, remind }  -> emails a code, keeps the form for 10 minutes
//   { action: "confirm", email, code }                                -> checks the code, saves the sign-up, returns { token, n, p }
// Deploy with --no-verify-jwt. Secret: RESEND_API_KEY. Tables: j65_pullup_pending, j65_pullups (no public access).
import { createClient } from "npm:@supabase/supabase-js@2";

const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY") ?? "";
const FROM = "Jamaica 65 <hello@selassiefest.com>";
const TTL_MIN = 10, COOLDOWN_S = 60, MAX_ATTEMPTS = 6, IP_MAX = 30, IP_WINDOW_MIN = 15;
const ORIGINS = ["https://selassiefest.com", "https://www.selassiefest.com"];

function cors(req: Request) {
  const o = req.headers.get("origin") || "";
  return {
    "Access-Control-Allow-Origin": ORIGINS.includes(o) ? o : ORIGINS[0],
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    Vary: "Origin",
  };
}
async function sha256(t: string) {
  const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t));
  return Array.from(new Uint8Array(b)).map((x) => x.toString(16).padStart(2, "0")).join("");
}
const clean = (v: unknown, max: number) => String(v ?? "").replace(/\s+/g, " ").trim().slice(0, max);
const isEmail = (s: string) => /^[^\s@<>()",;:]+@[^\s@<>()",;:]+\.[^\s@<>()",;:]+$/.test(s);
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));

Deno.serve(async (req) => {
  const h = { ...cors(req), "Content-Type": "application/json" };
  const reply = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: h });
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors(req) });
  if (req.method !== "POST") return reply({ error: "POST only" }, 405);
  let body: any;
  try { body = await req.json(); } catch { return reply({ error: "Bad request." }, 400); }
  const email = clean(body.email, 200).toLowerCase();
  if (!isEmail(email)) return reply({ error: "Please enter a valid email address. We send a 6-digit code to confirm it." }, 400);

  if (body.action === "send") {
    const eventId = clean(body.event_id, 60), name = clean(body.name, 40), party = Number(body.party);
    if (!/^[0-9a-f-]{36}$/.test(eventId)) return reply({ error: "That celebration could not be found." }, 400);
    if (!name) return reply({ error: "Please add a first name or nickname." }, 400);
    if (!Number.isInteger(party) || party < 1 || party > 10) return reply({ error: "Choose 1 to 10 people, counting yourself." }, 400);
    if (body.age !== true) return reply({ error: "Please confirm the age line to continue." }, 400);
    const { data: ev } = await db.from("j65_events").select("id, title").eq("id", eventId).eq("visible", true).maybeSingle();
    if (!ev) return reply({ error: "That celebration could not be found." }, 404);

    const ip = (req.headers.get("x-forwarded-for") || "unknown").split(",")[0].trim();
    const since = new Date(Date.now() - IP_WINDOW_MIN * 60000).toISOString();
    const { count } = await db.from("verification_ip_rate_limits").select("*", { count: "exact", head: true }).eq("purpose", "j65pullup").eq("ip", ip).gte("created_at", since);
    if ((count ?? 0) >= IP_MAX) return reply({ error: "Too many requests from this network. Please try again in a few minutes." }, 429);
    const { data: prior } = await db.from("j65_pullup_pending").select("created_at").eq("email", email).maybeSingle();
    if (prior && (Date.now() - new Date(prior.created_at).getTime()) / 1000 < COOLDOWN_S) {
      return reply({ error: `Please wait ${Math.ceil(COOLDOWN_S - (Date.now() - new Date(prior.created_at).getTime()) / 1000)} seconds before asking for another code.` }, 429);
    }
    const { data: dup } = await db.from("j65_pullups").select("id").eq("event_id", eventId).ilike("email", email).is("cancelled_at", null).limit(1);
    if (dup && dup.length) return reply({ error: "That email is already on the list for this celebration." }, 409);

    await db.from("verification_ip_rate_limits").insert({ ip, purpose: "j65pullup" });
    const code = String(100000 + (crypto.getRandomValues(new Uint32Array(1))[0] % 900000));
    const { error } = await db.from("j65_pullup_pending").upsert({
      email, event_id: eventId, code_hash: await sha256(code), attempts: 0,
      expires_at: new Date(Date.now() + TTL_MIN * 60000).toISOString(), created_at: new Date().toISOString(),
      payload: { name, party, show: body.show === true, remind: body.remind === true },
    }, { onConflict: "email" });
    if (error) return reply({ error: "Something went wrong. Please try again." }, 500);

    const res = await fetch("https://api.resend.com/emails", {
      method: "POST", headers: { Authorization: `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: FROM, to: [email], reply_to: "stephen@selassiefest.com", subject: "Your Jamaica 65 code: confirm you're pulling up",
        html: `<p>Greetings ${esc(name)},</p><p>Here is your code to confirm you're pulling up to <b>${esc(ev.title)}</b>:</p>
               <p style="font-size:28px;font-weight:700;letter-spacing:4px;">${code}</p>
               <p>Enter it on the page. It expires in ${TTL_MIN} minutes.</p>
               <p style="margin-top:24px;color:#888;font-size:0.85rem;">If you didn't ask for this, you can ignore it. Nothing is saved until the code is entered.</p>`,
      }),
    });
    if (!res.ok) { console.error("j65-pullup resend", res.status, (await res.text()).slice(0, 200)); return reply({ error: "We could not send the email. Please check the address and try again." }, 502); }
    return reply({ ok: true });
  }

  if (body.action === "confirm") {
    const code = clean(body.code, 12);
    const { data: row } = await db.from("j65_pullup_pending").select("*").eq("email", email).maybeSingle();
    if (!row) return reply({ error: "No code on file for this email. Please ask for a new one." }, 404);
    if (row.attempts >= MAX_ATTEMPTS) return reply({ error: "Too many tries. Please ask for a new code." }, 429);
    if (new Date(row.expires_at) < new Date()) return reply({ error: "That code expired. Please ask for a new one." }, 410);
    if ((await sha256(code)) !== row.code_hash) {
      await db.from("j65_pullup_pending").update({ attempts: row.attempts + 1 }).eq("email", email);
      return reply({ error: "That code doesn't match." }, 400);
    }
    const p = row.payload as any;
    const { data, error } = await db.rpc("j65_pullup_add_verified", { p_event_id: row.event_id, p_name: p.name, p_party: p.party, p_show: p.show, p_email: email, p_remind: p.remind });
    if (error) return reply({ error: error.message }, 400);
    await db.from("j65_pullup_pending").delete().eq("email", email);
    // "You're in" note, in Patois with the English line beneath. Sent after the sign-up is saved; a failure here never blocks the sign-up.
    try {
      const { data: ev } = await db.from("j65_events").select("title").eq("id", row.event_id).maybeSingle();
      const title = esc(ev?.title || "Jamaica 65"), nm = esc(p.name), n = Number(p.party) || 1;
      await fetch("https://api.resend.com/emails", {
        method: "POST", headers: { Authorization: `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          from: FROM, to: [email], reply_to: "stephen@selassiefest.com", subject: "Yuh a pull up! Jamaica 65",
          html: `<p>Greetings ${nm},</p>
                 <p style="font-size:22px;font-weight:700;margin:14px 0">Yuh a pull up!</p>
                 <p>Wi have yuh down fi <b>${title}</b>${n > 1 ? `, party of ${n}` : ""}. Nuff respect fi stepping up fi Jamaica 65. One love.</p>
                 <p style="color:#555">(You're confirmed for ${title}${n > 1 ? `, party of ${n}` : ""}. Thank you for stepping up for Jamaica 65.)</p>
                 <p>Tell yuh friend dem, and keep di globe going: <a href="https://selassiefest.com/jamaica65/globe/">selassiefest.com/jamaica65/globe</a></p>
                 <p style="color:#888;font-size:0.85rem;margin-top:22px">Jamaica 65 | Ras Tafari Inc. To change your plans, return to the globe on the device you signed up from.</p>`,
        }),
      }).catch(() => null);
    } catch (_) { /* ignore */ }
    return reply(data);
  }
  return reply({ error: "Unknown action." }, 400);
});
