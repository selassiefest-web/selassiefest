// Shared live state for the Park Supervisor meeting page (rti/park-supervisor-agenda/).
// Reading needs only the meeting key. Editing needs a sign-in (emailed 6-digit code or one-click link) for someone
// on the private invite list (park_agenda.attendees). Every edit is recorded under that person's name.
//
// GET  ?k=KEY[&s=SESSION]  returns the shared state (plus "me" when the session is valid).
// POST {k, action:"login_request", email}            emails a code and a link to an invitee.
// POST {k, action:"login_verify", token | email+code} returns {session, name}.
// POST {k, s, cid, units:{field:{v,base|force}}, adds, dels, presence:{field}} saves (session required), then returns
//      the state plus "conflicts": fields someone else saved first (those saves are NOT applied).
// Secrets: PARK_AGENDA_KEY (the page key), RESEND_API_KEY. Neither is ever committed.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
const KEY = Deno.env.get("PARK_AGENDA_KEY") ?? "";
const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");
const FROM = "Ras Tafari Inc. <hello@selassiefest.com>";
const PAGE = "https://selassiefest.com/rti/park-supervisor-agenda/";
const ORIGINS = ["https://selassiefest.com", "https://www.selassiefest.com"];
const ID = "park-supervisor-2026-12";
const PRESENCE_TTL_S = 12;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const esc = (s: unknown) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c] as string));

async function whoIs(s: unknown): Promise<string | null> {
  if (typeof s !== "string" || !UUID.test(s)) return null;
  const { data } = await db.rpc("park_agenda_session", { p_token: s });
  return (data as string | null) ?? null;
}

Deno.serve(async (req) => {
  const origin = req.headers.get("origin") ?? "";
  const cors = {
    "Access-Control-Allow-Origin": ORIGINS.includes(origin) ? origin : ORIGINS[0],
    "Access-Control-Allow-Headers": "content-type, authorization, apikey",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Content-Type": "application/json",
  };
  const out = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: cors });
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
  try {
    const url = new URL(req.url);
    let body: any = null;
    if (req.method === "POST") body = await req.json();
    const k = (body?.k ?? url.searchParams.get("k") ?? "") as string;
    if (!KEY || k !== KEY) return out({ error: "bad key" }, 401);

    // ---- sign-in ----
    if (req.method === "POST" && body.action === "login_request") {
      const email = String(body.email ?? "").trim().toLowerCase();
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return out({ error: "invalid_email" }, 400);
      const { data, error } = await db.rpc("park_agenda_login_new", { p_email: email });
      if (error) {
        if (/not_invited/.test(error.message)) return out({ error: "not_invited" }, 404);
        if (/rate/.test(error.message)) return out({ error: "too_many_requests" }, 429);
        return out({ error: "server_error" }, 500);
      }
      const row = Array.isArray(data) ? data[0] : data;
      if (!row) return out({ error: "server_error" }, 500);
      const link = `${PAGE}?k=${encodeURIComponent(KEY)}&signin=${row.o_token}`;
      const first = esc(String(row.o_name).split(" ")[0]);
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          from: FROM,
          to: email,
          reply_to: "stephen@selassiefest.com",
          subject: "Your sign-in code for the meeting agenda",
          html: `<p>Greetings ${first},</p>
<p>Your code is <b style="font-size:1.4rem;letter-spacing:4px">${esc(row.o_code)}</b></p>
<p>Or <a href="${link}" style="display:inline-block;background:#2F6AC0;color:#ffffff;padding:10px 18px;border-radius:6px;text-decoration:none;font-weight:600;">Sign in to edit the agenda</a></p>
<p style="color:#555;font-size:0.9rem;">Use it within 30 minutes. After that, this browser stays signed in for 30 days, and your edits show under your name. If you didn't ask for this, you can ignore this email.</p>
<p style="color:#555;font-size:0.9rem;">Ras Tafari Inc. | 501(c)(3) | EIN 42-3036705</p>`,
          text: `Greetings ${String(row.o_name).split(" ")[0]},\n\nYour code is ${row.o_code}\nOr open this link to sign in: ${link}\n\nUse it within 30 minutes. If you didn't ask for this, you can ignore this email.\n\nRas Tafari Inc. | 501(c)(3) | EIN 42-3036705`,
        }),
      });
      if (!res.ok) return out({ error: "email_failed" }, 502);
      return out({ ok: true });
    }
    if (req.method === "POST" && body.action === "login_verify") {
      const token = typeof body.token === "string" && UUID.test(body.token) ? body.token : null;
      const { data, error } = await db.rpc("park_agenda_login_verify", {
        p_token: token, p_email: token ? null : String(body.email ?? "").trim().toLowerCase(), p_code: token ? null : String(body.code ?? "").trim(),
      });
      if (error) return out({ error: "server_error" }, 500);
      const row = Array.isArray(data) ? data[0] : data;
      if (!row) return out({ error: "bad_code" }, 401);
      return out({ session: row.o_session, name: row.o_name });
    }

    // ---- saves (signed in only) ----
    let conflicts: string[] = [];
    const me = await whoIs(req.method === "POST" ? body.s : url.searchParams.get("s"));
    if (req.method === "POST") {
      if (!me) return out({ error: "signin" }, 403);
      const units = body.units ?? {}, adds = body.adds ?? {}, dels = body.dels ?? {};
      if (JSON.stringify([units, adds, dels]).length > 300_000) return out({ error: "too large" }, 413);
      for (const u of Object.values(units) as any[]) {
        if (!u || typeof u !== "object" || typeof u.v !== "string" || u.v.length > 60_000) return out({ error: "reload" }, 409);
      }
      const cid = String(body.cid ?? "").replace(/[^a-z0-9]/gi, "").slice(0, 24);
      if (!cid) return out({ error: "reload" }, 409);
      const { data, error } = await db.rpc("park_agenda_apply", {
        p_name: me, p_cid: cid, p_units: units, p_adds: adds, p_dels: dels, p_presence: body.presence ?? {},
      });
      if (error) return out({ error: error.message }, 500);
      conflicts = (data?.conflicts ?? []) as string[];
    }
    const { data, error } = await db.from("park_agenda").select("units,adds,dels,presence,attendees,rev").eq("id", ID).single();
    if (error) return out({ error: error.message }, 500);
    const cutoff = Date.now() / 1000 - PRESENCE_TTL_S;
    const presence: Record<string, unknown> = {};
    for (const [c, p] of Object.entries((data.presence ?? {}) as Record<string, any>)) if (p && p.ts > cutoff) presence[c] = p;
    return out({ ...data, presence, conflicts, me });
  } catch (e) {
    return out({ error: String(e) }, 400);
  }
});
