// Supabase Edge Function: rti-board-package
// The "Download agreement package" button on /rti/board/budget/.
//
//   { token, series_id, check: true }   Is there a package for this series?
//   { token, series_id }                One PDF: the proposed agreement
//       (<series_id>/agreement.txt) followed by the certificate of insurance
//       (<series_id>/coi.pdf), both in the private bucket rti-board-files.
//
// Same personal director link as rti-board-budget. Neither file is ever in the
// repository. Deploy with --no-verify-jwt.
import { createClient } from "npm:@supabase/supabase-js@2";
import * as pdfLib from "npm:pdf-lib@1.17.1";
import { encodeBase64 } from "jsr:@std/encoding@1/base64";
import { buildPackage } from "./package.js";

const FILES = "rti-board-files";
const ALLOWED_ORIGINS = ["https://selassiefest.com", "https://www.selassiefest.com"];

function cors(req: Request) {
  const origin = req.headers.get("origin") || "";
  return {
    "Access-Control-Allow-Origin": ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0],
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    Vary: "Origin",
  };
}

async function sha256(text: string) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

Deno.serve(async (req) => {
  const headers = { ...cors(req), "Content-Type": "application/json" };
  const reply = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers });
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors(req) });
  if (req.method !== "POST") return reply({ ok: false, error: "Use POST." }, 405);

  let body: Record<string, unknown>;
  try { body = JSON.parse((await req.text()) || "{}"); } catch { return reply({ ok: false, error: "Couldn't read the request." }, 400); }
  const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

  const token = String(body.token ?? "");
  const bad = () => reply({ ok: false, error: "This link isn't valid. Ask for a new one." }, 401);
  if (!/^[0-9a-f]{64}$/.test(token)) return bad();
  const { data: me } = await supabase.from("rti_bb_members").select("id").contains("token_hashes", [await sha256(token)]).maybeSingle();
  if (!me) return bad();

  const { data: s } = await supabase.from("rti_bb_series").select("id").eq("id", String(body.series_id ?? "")).maybeSingle();
  if (!s) return reply({ ok: false, error: "Unknown venue." }, 400);

  if (body.check) {
    const { data: files } = await supabase.storage.from(FILES).list(s.id);
    const names = (files ?? []).map((f) => f.name);
    return reply({ ok: true, has: names.includes("agreement.txt") && names.includes("coi.pdf") });
  }

  const [text, coi] = await Promise.all([
    supabase.storage.from(FILES).download(`${s.id}/agreement.txt`),
    supabase.storage.from(FILES).download(`${s.id}/coi.pdf`),
  ]);
  if (text.error || coi.error) return reply({ ok: false, error: "This venue doesn't have both an agreement and a certificate on file yet." }, 404);
  try {
    const pdf = await buildPackage(pdfLib, await text.data.text(), new Uint8Array(await coi.data.arrayBuffer()));
    return reply({ ok: true, filename: `RTI_proposed_agreement_and_COI_${s.id}.pdf`, data: encodeBase64(pdf) });
  } catch (e) {
    console.error("rti-board-package", String(e));
    return reply({ ok: false, error: "Couldn't build the PDF." }, 500);
  }
});
