// Shared live state for the committee meeting page (rti/venue-partner-agenda/).
// GET ?k=KEY returns the shared state; POST {k, units, adds, dels} merges a change in.
// The key is the secret VENUE_AGENDA_KEY (set with `supabase secrets set`, never committed).
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
const KEY = Deno.env.get("VENUE_AGENDA_KEY") ?? "";
const ORIGINS = ["https://selassiefest.com", "https://www.selassiefest.com"];
const ID = "lost-boyz-2026-12";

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

    if (req.method === "POST") {
      const raw = JSON.stringify([body.units ?? {}, body.adds ?? {}, body.dels ?? {}]);
      if (raw.length > 400_000) return out({ error: "too large" }, 413);
      const { error } = await db.rpc("venue_agenda_merge", {
        p_units: body.units ?? {}, p_adds: body.adds ?? {}, p_dels: body.dels ?? {},
      });
      if (error) return out({ error: error.message }, 500);
    }
    const { data, error } = await db.from("venue_agenda").select("units,adds,dels,rev").eq("id", ID).single();
    if (error) return out({ error: error.message }, 500);
    return out(data);
  } catch (e) {
    return out({ error: String(e) }, 400);
  }
});
