// BIOS102 codes for students, who do not sign in. A class code plus a 6-digit code sent to a NON-university
// address gives a random account used only for graded quizzes and class data (supabase/bios102-anon.sql).
// The address is used to send one message and is never stored or logged here: only an HMAC of it is saved.
// (The email and hosting providers keep their own delivery logs.)
//
//   POST {action:'request', email, classCode}     -> {ok:true, challengeId}
//   POST {action:'verify',  challengeId, otp}     -> {ok:true, token, account, term, expiresAt}
//   anything refused                              -> {ok:false, error, message}
//
// Deploy with --no-verify-jwt. Secrets: BIOS102_EMAIL_PEPPER (random; changing it orphans every account), RESEND_API_KEY.

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY")!;
const PEPPER = Deno.env.get("BIOS102_EMAIL_PEPPER") || "";

const ORIGIN = "https://selassiefest.com";
const CORS = {
  "Access-Control-Allow-Origin": ORIGIN,
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Vary": "Origin",
};

const reply = (status: number, body: Record<string, unknown>) =>
  new Response(JSON.stringify(body), { status, headers: { ...CORS, "Content-Type": "application/json" } });
const refuse = (status: number, error: string, message: string, more: Record<string, unknown> = {}) =>
  reply(status, { ok: false, error, message, ...more });

const hex = (b: ArrayBuffer | Uint8Array) => Array.from(new Uint8Array(b), (x) => x.toString(16).padStart(2, "0")).join("");
const utf8 = (s: string) => new TextEncoder().encode(s);

async function hmac(text: string) {
  const key = await crypto.subtle.importKey("raw", utf8(PEPPER), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return hex(await crypto.subtle.sign("HMAC", key, utf8(text)));
}

// six digits, every value equally likely
function sixDigits() {
  const n = new Uint32Array(1);
  do crypto.getRandomValues(n); while (n[0] >= 4294000000);
  return String(n[0] % 1000000).padStart(6, "0");
}

// returns the address to send to and the form that names the person (one account per mailbox)
function readEmail(raw: unknown) {
  const to = String(raw || "").trim().toLowerCase();
  const m = to.match(/^([a-z0-9!#$%&'*+/=?^_`{|}~.-]{1,64})@((?:[a-z0-9-]+\.)+[a-z]{2,})$/);
  if (!m || to.length > 254) return null;
  let [, local, domain] = m;
  if (domain === "gmail.com" || domain === "googlemail.com") {
    local = local.split("+")[0].replace(/\./g, "");
    domain = "gmail.com";
    if (!local) return null;
  }
  return { to, domain, same: `${local}@${domain}` };
}

async function rpc(fn: string, args: Record<string, unknown>) {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/${fn}`, {
    method: "POST",
    headers: { apikey: SERVICE_ROLE_KEY, Authorization: `Bearer ${SERVICE_ROLE_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify(args),
  });
  if (!res.ok) throw new Error(`${fn} ${res.status}`);   // never the body: it can repeat what was sent
  return await res.json();
}

async function request(req: Request, body: Record<string, unknown>) {
  const email = readEmail(body.email);
  if (!email) return refuse(400, "bad_email", "Type a whole email address.");
  if (/(^|\.)uwp\.edu$/.test(email.domain)) {
    return refuse(400, "university_email", "Use a personal email address, not a university one.");
  }
  const classCode = String(body.classCode || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 20);
  if (!classCode) return refuse(400, "bad_code", "Type the class code.");

  const ip = req.headers.get("cf-connecting-ip") || (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "unknown";
  const id = crypto.randomUUID();
  const otp = sixDigits();
  const out = await rpc("bios102_anon_challenge_new", {
    p_id: id,
    p_email_hash: await hmac(`email:${email.same}`),
    p_ip_hash: await hmac(`ip:${ip}`),
    p_class_code: classCode,
    p_otp_hash: await hmac(`otp:${id}:${otp}`),
  });
  if (!out.ok) {
    return out.error === "bad_code"
      ? refuse(400, "bad_code", "That class code is not valid. Check it with your instructor.")
      : refuse(429, "limit", "Too many tries. Wait a while and try again.");
  }

  const sent = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: "BIOS102 Lab Companion <hello@selassiefest.com>",
      to: [email.to],
      subject: "Your BIOS102 code",
      text: `Your BIOS102 code is ${otp}. It works for 10 minutes.\n\nIf you did not ask for it, ignore this message.`,
      html: `<p>Your BIOS102 code is:</p><p style="font-size:30px;font-weight:700;letter-spacing:4px;margin:8px 0;">${otp}</p><p>It works for 10 minutes. If you did not ask for it, ignore this message.</p>`,
    }),
  });
  if (!sent.ok) {
    console.error("mail not sent, status", sent.status);
    return refuse(502, "mail", "The code could not be sent. Try again in a few minutes.");
  }
  return reply(200, { ok: true, challengeId: id });
}

async function verify(body: Record<string, unknown>) {
  const id = String(body.challengeId || "");
  const otp = String(body.otp || "").replace(/\D/g, "");
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id) || otp.length !== 6) {
    return refuse(400, "wrong", "Type the 6 digits from the email.");
  }
  const token = hex(crypto.getRandomValues(new Uint8Array(32)));
  const out = await rpc("bios102_anon_challenge_verify", {
    p_id: id.toLowerCase(),
    p_otp_hash: await hmac(`otp:${id.toLowerCase()}:${otp}`),
    p_token_hash: hex(await crypto.subtle.digest("SHA-256", utf8(token))),
  });
  if (!out.ok) {
    if (out.error === "wrong") return refuse(400, "wrong", "That is not the code in the email.", { left: out.left });
    if (out.error === "full") return refuse(409, "full", "This class code has no places left. Tell your instructor.");
    return refuse(410, "expired", "That code has run out. Ask for a new one.");
  }
  return reply(200, { ok: true, token, account: out.account, term: out.term, expiresAt: out.expires_at });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return refuse(405, "method", "Not allowed.");
  if (req.headers.get("origin") !== ORIGIN) return refuse(403, "origin", "Not allowed.");
  if (!PEPPER) return refuse(500, "setup", "Codes are not set up yet.");
  let body: Record<string, unknown>;
  try {
    const text = await req.text();
    if (text.length > 2000) throw new Error("too long");
    body = JSON.parse(text);
    if (!body || typeof body !== "object") throw new Error("not an object");
  } catch {
    return refuse(400, "bad_request", "Bad request.");
  }
  try {
    if (body.action === "request") return await request(req, body);
    if (body.action === "verify") return await verify(body);
    return refuse(400, "bad_request", "Bad request.");
  } catch (e) {
    console.error("bios102-code failed:", (e as Error).message);
    return refuse(500, "server", "Something went wrong. Try again.");
  }
});
