// Public gate for the Reggaerobics Challenge (board rg) and Spoken Word (board sw).
// Deploy with --no-verify-jwt.
// actions:
//   react        add/remove a favorite, fire or "I can do it" (throttled per IP)
//   submit       new move, challenge take or comment. Turnstile + honeypot +
//                throttle; saved as pending; optional signed video upload URL
//   media        short-lived link to the uploaded video of an APPROVED post
//   review_media same for any post, for a signed-in reviewer
// Secrets: TURNSTILE_SECRET_KEY, RESEND_API_KEY.
import { createClient } from "npm:@supabase/supabase-js@2";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const TURNSTILE_SECRET_KEY = Deno.env.get("TURNSTILE_SECRET_KEY");
const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");

const ORIGINS = ["https://selassiefest.com", "https://www.selassiefest.com"];
const HOSTNAMES = ["selassiefest.com", "www.selassiefest.com"];
const BUCKET = "rg-videos";
const MAX_VIDEO = 50 * 1024 * 1024;
const TYPES: Record<string, string> = {
  "video/mp4": "mp4", "video/quicktime": "mov", "video/webm": "webm", "video/3gpp": "3gp", "video/x-m4v": "m4v",
  "audio/mpeg": "mp3", "audio/mp4": "m4a", "audio/x-m4a": "m4a", "audio/webm": "weba", "audio/ogg": "ogg", "audio/wav": "wav",
};
const PIECE = /^poem-[a-z0-9-]{1,60}$/;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const cors = (req: Request) => {
  const origin = req.headers.get("origin") || "";
  return {
    "Access-Control-Allow-Origin": ORIGINS.includes(origin) ? origin : ORIGINS[0],
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    Vary: "Origin",
  };
};

const text = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "") || null;
const esc = (s: unknown) => String(s ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

async function turnstileOk(token: string, ip: string) {
  const form = new FormData();
  form.append("secret", TURNSTILE_SECRET_KEY || "");
  form.append("response", token);
  if (ip !== "unknown") form.append("remoteip", ip);
  const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", body: form });
  const out = await res.json();
  return out.success === true && HOSTNAMES.includes(out.hostname);
}

async function throttled(db: ReturnType<typeof createClient>, ip: string, purpose: string, perHour: number) {
  const since = new Date(Date.now() - 3600_000).toISOString();
  const { count } = await db.from("verification_ip_rate_limits").select("*", { count: "exact", head: true })
    .eq("purpose", purpose).eq("ip", ip).gte("created_at", since);
  if ((count || 0) >= perHour) return true;
  await db.from("verification_ip_rate_limits").insert({ ip, purpose });
  return false;
}

async function notify(post: Record<string, unknown>) {
  if (!RESEND_API_KEY) return;
  const rows = ["kind", "title", "piece", "body", "move_name", "move_slug", "dancer_name", "country", "video_url", "note"]
    .filter((k) => post[k]).map((k) => `<li><b>${esc(k.replace("_", " "))}:</b> ${esc(post[k])}</li>`).join("");
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: "SelassieFest Community <hello@selassiefest.com>",
      to: "stephen@selassiefest.com",
      subject: `${post.board === "sw" ? "Spoken Word" : "Reggaerobics"}: new ${post.kind} to review`,
      html: `<p>Greetings Stephen,</p><ul>${rows}</ul><p><a href="https://selassiefest.com/main-stage/reggaerobics/challenge/review/">Open the review queue</a></p>`,
    }),
  });
  if (!res.ok) console.error("rg-community notify failed", res.status);
}

Deno.serve(async (req) => {
  const headers = { ...cors(req), "Content-Type": "application/json" };
  const reply = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers });
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors(req) });
  if (req.method !== "POST") return reply({ error: "POST only" }, 405);

  try {
    const raw = await req.text();
    if (raw.length > 12_000) return reply({ error: "That's too much text for one post." }, 413);
    const body = JSON.parse(raw || "{}");
    const ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "unknown";
    const db = createClient(SUPABASE_URL, SERVICE_ROLE_KEY);

    if (body.action === "react") {
      const target = String(body.target || "");
      const kind = String(body.kind || "");
      const voter = String(body.voter || "");
      if (!["fav", "fire", "cando"].includes(kind) || !UUID.test(voter)) return reply({ error: "Bad request." }, 400);
      const isPost = target.startsWith("p:");
      if (isPost && !UUID.test(target.slice(2))) return reply({ error: "Bad request." }, 400);
      const { data: found } = isPost
        ? await db.from("rg_posts").select("id").eq("id", target.slice(2)).eq("status", "approved").maybeSingle()
        : target.startsWith("sw:")
        ? { data: PIECE.test(target.slice(3)) }
        : await db.from("rg_moves").select("slug").eq("slug", target).eq("active", true).maybeSingle();
      if (!found) return reply({ error: "Not found." }, 404);
      if (await throttled(db, ip, "rg:react", 400)) return reply({ error: "Slow down a little and try again." }, 429);
      const { error } = body.on
        ? await db.from("rg_reactions").upsert({ target, kind, voter }, { onConflict: "target,kind,voter", ignoreDuplicates: true })
        : await db.from("rg_reactions").delete().match({ target, kind, voter });
      if (error) throw error;
      return reply({ ok: true });
    }

    if (body.action === "media" || body.action === "review_media") {
      const id = String(body.id || "");
      if (!UUID.test(id)) return reply({ error: "Bad request." }, 400);
      if (body.action === "review_media") {
        const { error } = await db.rpc("rg_review_load", { p_session: String(body.session || "") });
        if (error) return reply({ error: "Please sign in again." }, 401);
      }
      let query = db.from("rg_posts").select("video_path").eq("id", id);
      if (body.action === "media") query = query.eq("status", "approved");
      const { data } = await query.maybeSingle();
      if (!data?.video_path) return reply({ error: "No video." }, 404);
      const { data: signed, error } = await db.storage.from(BUCKET).createSignedUrl(data.video_path as string, 3600);
      if (error) return reply({ error: "The video file did not arrive." }, 404);
      return reply({ ok: true, url: signed.signedUrl });
    }

    if (body.action !== "submit") return reply({ error: "Unknown action." }, 400);
    if (String(body.website || "").trim() !== "") return reply({ ok: true }); // honeypot
    if (!body.token || !(await turnstileOk(String(body.token), ip))) {
      return reply({ error: "We couldn't verify you're a person. Please try again." }, 400);
    }
    if (await throttled(db, ip, "rg:submit", 12)) return reply({ error: "Too many posts from this network. Try again later." }, 429);

    const r = body.record || {};
    const kind = String(r.kind || "");
    const board = r.board === "sw" ? "sw" : "rg";
    const kinds = board === "sw" ? ["poem", "reading", "comment"] : ["move", "challenge", "comment"];
    if (!kinds.includes(kind)) return reply({ error: "Bad request." }, 400);
    const piece = text(r.piece, 70);
    if (piece && !PIECE.test(piece)) return reply({ error: "Bad request." }, 400);
    const videoUrl = text(r.video_url, 500);
    if (videoUrl && !/^https:\/\/[^\s]+$/i.test(videoUrl)) return reply({ error: "Video links must start with https://" }, 400);
    const post: Record<string, unknown> = {
      kind,
      board,
      piece,
      title: text(r.title, 120),
      body: text(r.body, 5000),
      move_slug: text(r.move_slug, 120),
      move_name: text(r.move_name, 80),
      aliases: text(r.aliases, 200),
      picks: Array.isArray(r.picks) ? r.picks.slice(0, 3).map((p: unknown) => String(p).slice(0, 120)) : null,
      dancer_name: text(r.dancer_name, 60),
      country: text(r.country, 60),
      creator_credit: text(r.creator_credit, 120),
      crew: text(r.crew, 120),
      song: text(r.song, 160),
      note: text(r.note, 600),
      video_url: videoUrl,
      email: text(r.email, 160),
      age_ok: r.age_ok === true,
      permission: r.permission === true,
    };
    if (!post.dancer_name) return reply({ error: "Add your name or dancer name." }, 400);
    const file = body.file;
    if (kind === "comment") {
      if (!post.note) return reply({ error: "Write a comment first." }, 400);
    } else {
      if (!post.age_ok || !post.permission) return reply({ error: "Please tick both boxes." }, 400);
      if (kind === "poem") {
        if (!post.title) return reply({ error: "Give your poem a title." }, 400);
        if (!post.body && !videoUrl && !file) return reply({ error: "Say or type your poem, or send a recording." }, 400);
      } else if (!videoUrl && !file) return reply({ error: "Add a video link or a video file." }, 400);
      if (kind === "move" && !post.move_name) return reply({ error: "Name the move." }, 400);
    }
    if (file && kind !== "comment") {
      const ext = TYPES[String(file.type || "")];
      if (!ext) return reply({ error: "Please send an MP4, MOV, WEBM or 3GP video, or an MP3, M4A, OGG or WAV recording." }, 400);
      if (!(Number(file.size) > 0 && Number(file.size) <= MAX_VIDEO)) return reply({ error: "Videos can be up to 50 MB. Send a link for longer ones." }, 400);
      post.video_path = `${new Date().toISOString().slice(0, 10)}/${crypto.randomUUID()}.${ext}`;
    }

    const { data: saved, error } = await db.from("rg_posts").insert(post).select("id").single();
    if (error) {
      if (error.code === "23503") return reply({ error: "That move was not found." }, 400);
      throw error;
    }
    let upload = null;
    if (post.video_path) {
      const { data: signed, error: signError } = await db.storage.from(BUCKET).createSignedUploadUrl(post.video_path as string);
      if (signError) {
        await db.from("rg_posts").delete().eq("id", saved.id);
        throw signError;
      }
      upload = signed.signedUrl;
    }
    await notify(post).catch((e) => console.error("rg-community notify", e));
    return reply({ ok: true, upload });
  } catch (e) {
    console.error("rg-community error:", e);
    return reply({ error: "Something went wrong. Please try again." }, 500);
  }
});
