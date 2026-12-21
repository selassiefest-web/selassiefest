// Supabase Edge Function: j65-request
// Behind "Represent your place" on the Jamaica 65 globe. Saves the request (through the j65_request_rep rules and rate limits),
// tells staff by email, and sends the requester a short "we have it" note.
// Deploy with --no-verify-jwt. Secret: RESEND_API_KEY. No personal data is stored in this file.
import { createClient } from "npm:@supabase/supabase-js@2";

const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY") ?? "";
const FROM = "Jamaica 65 <hello@selassiefest.com>";
const STAFF = "stephen@selassiefest.com";
const ORIGINS = ["https://selassiefest.com", "https://www.selassiefest.com"];
const cors = (req: Request) => ({
  "Access-Control-Allow-Origin": ORIGINS.includes(req.headers.get("origin") || "") ? req.headers.get("origin")! : ORIGINS[0],
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS", Vary: "Origin",
});
const esc = (s: unknown) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
const mail = (b: unknown) => fetch("https://api.resend.com/emails", { method: "POST", headers: { Authorization: `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json" }, body: JSON.stringify(b) }).catch(() => null);

Deno.serve(async (req) => {
  const h = { ...cors(req), "Content-Type": "application/json" };
  const reply = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: h });
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors(req) });
  if (req.method !== "POST") return reply({ error: "POST only" }, 405);
  let b: any; try { b = await req.json(); } catch { return reply({ error: "Bad request." }, 400); }
  // One network may send at most 8 requests per 15 minutes, so the form cannot be used to flood staff or to mail strangers.
  const ip = (req.headers.get("x-forwarded-for") || "unknown").split(",")[0].trim();
  const since = new Date(Date.now() - 15 * 60000).toISOString();
  const { count: ipN } = await db.from("verification_ip_rate_limits").select("*", { count: "exact", head: true }).eq("purpose", "j65request").eq("ip", ip).gte("created_at", since);
  if ((ipN ?? 0) >= 8) return reply({ error: "Too many requests from this network. Please try again in a few minutes." }, 429);
  await db.from("verification_ip_rate_limits").insert({ ip, purpose: "j65request" });
  const { error } = await db.rpc("j65_request_rep", {
    p_place_key: b.place_key ?? null, p_place_name: b.place_name ?? "", p_level: b.level ?? null, p_lat: b.lat ?? null, p_lng: b.lng ?? null,
    p_parent_key: b.parent_key ?? null, p_name: b.name ?? "", p_org: b.org ?? "", p_email: b.email ?? "", p_message: b.message ?? "",
  });
  if (error) return reply({ error: error.message }, 400);
  const name = String(b.name ?? "").slice(0, 120), place = String(b.place_name ?? "").slice(0, 120), org = String(b.org ?? "").slice(0, 160), email = String(b.email ?? "").trim().toLowerCase().slice(0, 200);
  // During a surge, keep saving every request but stop emailing staff after 40 an hour (the list is still there to approve).
  const { count: lastHour } = await db.from("j65_requests").select("*", { count: "exact", head: true }).gte("created_at", new Date(Date.now() - 3600000).toISOString());
  const tooMany = (lastHour ?? 0) > 40;
  await Promise.all([
    tooMany ? null : mail({ from: FROM, to: [STAFF], reply_to: email, subject: `Jamaica 65 request to represent: ${place}`,
      html: `<p><b>${esc(name)}</b>${org ? ` (${esc(org)})` : ""} asks to represent <b>${esc(place)}</b>.</p><p>Email: ${esc(email)}</p><p>${esc(b.message)}</p><p>Open the requests list and issue a private link when ready.</p>` }),
    mail({ from: FROM, to: [email], reply_to: STAFF, subject: "Jamaica 65: we have your request",
      html: `<p>Greetings ${esc(name)},</p><p>Thank you for stepping up for <b>${esc(place)}</b> on the Jamaica 65 globe. Your request is in, and we will write to you with your private link where you can add what is happening there.</p><p>Jamaica 65 | Ras Tafari Inc.</p>` }),
  ]);
  return reply({ ok: true });
});
