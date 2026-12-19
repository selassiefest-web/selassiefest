// Sign-in links for the private notes page (/naacp-notes/). Called from the
// page with { email }. If the email is on naacp_notes_members, creates a
// pending naacp_notes_login_links row (the token is the credential) and
// emails the link; naacp_notes_verify activates it when clicked (open it within 30 minutes; the session then lasts 30 days).
// See supabase/naacp-notes-schema.sql. Deploy with --no-verify-jwt (the page
// calls it without a session), same as sscc-bylaws-login.
import { createClient } from "npm:@supabase/supabase-js@2";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");
const FROM = "Ras Tafari Inc. <hello@selassiefest.com>";
const PAGE = "https://selassiefest.com/naacp-notes/";
const MAX_LINKS_PER_HOUR = 5;

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function reply(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });
}

function escapeHtml(s: unknown) {
  return String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c] as string));
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return reply({ error: "method not allowed" }, 405);

  const { email: raw } = await req.json().catch(() => ({}));
  const email = String(raw ?? "").trim().toLowerCase();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return reply({ error: "invalid_email" }, 400);

  const admin = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);
  const { data: member, error: mErr } = await admin
    .from("naacp_notes_members").select("email, display_name").ilike("email", email).maybeSingle();
  if (mErr) return reply({ error: "server_error" }, 500);
  if (!member) return reply({ error: "not_a_member" }, 404);

  const hourAgo = new Date(Date.now() - 60 * 60 * 1000).toISOString();
  const { count } = await admin
    .from("naacp_notes_login_links").select("token", { count: "exact", head: true })
    .ilike("email", email).gte("created_at", hourAgo);
  if ((count ?? 0) >= MAX_LINKS_PER_HOUR) return reply({ error: "too_many_requests" }, 429);

  const { data: link, error: lErr } = await admin
    .from("naacp_notes_login_links").insert({ email: member.email }).select("token").single();
  if (lErr || !link) return reply({ error: "server_error" }, 500);

  const url = `${PAGE}?signin=${link.token}`;
  const first = escapeHtml(String(member.display_name).split(" ")[0]);
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: FROM,
      to: member.email,
      subject: "Your link to Albert's notes from the NAACP general meeting",
      html: `
        <p>Greetings ${first},</p>
        <p><a href="${url}" style="display:inline-block;background:#1f5f3a;color:#ffffff;padding:10px 18px;border-radius:6px;text-decoration:none;font-weight:600;">Open Albert's notes</a></p>
        <p style="color:#555;font-size:0.9rem;">Open the link within 30 minutes. After that, this browser stays signed in for 30 days.
        If you didn't ask for it, you can ignore this email.</p>
        <p style="color:#555;font-size:0.9rem;">Ras Tafari Inc. | 501(c)(3) | EIN 42-3036705</p>`,
    }),
  });
  if (!res.ok) return reply({ error: "email_failed" }, 502);
  return reply({ ok: true });
});
