// Supabase Edge Function: j65-remind
// Daily. Emails everyone who ticked "remind me" the day before their celebration starts (Patois line plus English).
// Safe to call any number of times: each sign-up is stamped reminded_at and never emailed twice. Sends at most 90 per run.
// Deploy with --no-verify-jwt. Secret: RESEND_API_KEY. No personal data in this file.
import { createClient } from "npm:@supabase/supabase-js@2";

const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const KEY = Deno.env.get("RESEND_API_KEY") ?? "";
const FROM = "Jamaica 65 <hello@selassiefest.com>";
const esc = (s: unknown) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
const fmt = (d: string) => new Date(d + "T12:00:00Z").toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });

Deno.serve(async () => {
  const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
  const { data: evs } = await db.from("j65_events").select("id, title, venue, starts_on").eq("starts_on", tomorrow).eq("visible", true);
  let sent = 0;
  for (const ev of evs ?? []) {
    const { data: rows } = await db.from("j65_pullups").select("id, name, email, party").eq("event_id", ev.id).eq("remind", true).is("cancelled_at", null).is("reminded_at", null).not("email", "is", null).limit(90 - sent);
    for (const r of rows ?? []) {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST", headers: { Authorization: `Bearer ${KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          from: FROM, to: [r.email], reply_to: "stephen@selassiefest.com", subject: `Tomorrow: ${ev.title}. Yuh a pull up!`,
          html: `<p>Greetings ${esc(r.name)},</p><p style="font-size:20px;font-weight:700">Tomorrow a di day. Yuh a pull up!</p>
                 <p><b>${esc(ev.title)}</b><br>${esc(fmt(ev.starts_on))}${ev.venue ? `<br>${esc(ev.venue)}` : ""}</p>
                 <p style="color:#555">(Your Jamaica 65 celebration is tomorrow. We are glad you are coming.)</p>
                 <p>See di plan pon di globe: <a href="https://selassiefest.com/jamaica65/globe/">selassiefest.com/jamaica65/globe</a>. One love.</p>
                 <p style="color:#888;font-size:.85rem;margin-top:20px">Jamaica 65 | Ras Tafari Inc.</p>`,
        }),
      }).catch(() => null);
      if (res && res.ok) { await db.from("j65_pullups").update({ reminded_at: new Date().toISOString() }).eq("id", r.id); sent++; }
      await new Promise((ok) => setTimeout(ok, 600));
      if (sent >= 90) break;
    }
  }
  return new Response(JSON.stringify({ ok: true, sent }), { headers: { "Content-Type": "application/json" } });
});
