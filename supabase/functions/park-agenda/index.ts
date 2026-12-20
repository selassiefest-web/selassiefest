// Shared live state for the Park Supervisor meeting page (rti/park-supervisor-agenda/).
// GET  ?k=KEY            returns the shared state.
// POST {k, name, cid, units:{field:{v,base|force}}, adds, dels, presence:{field}} saves, then returns the state
//      plus "conflicts": fields that someone else saved first (those saves are NOT applied).
// The key is the secret PARK_AGENDA_KEY (set with `supabase secrets set`, never committed).
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
const KEY = Deno.env.get("PARK_AGENDA_KEY") ?? "";
const ORIGINS = ["https://selassiefest.com", "https://www.selassiefest.com"];
const ID = "park-supervisor-2026-12";
const PRESENCE_TTL_S = 12;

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
    let conflicts: string[] = [];
    if (req.method === "POST") {
      const units = body.units ?? {}, adds = body.adds ?? {}, dels = body.dels ?? {};
      if (JSON.stringify([units, adds, dels]).length > 300_000) return out({ error: "too large" }, 413);
      // An old copy of the page (before the Dec 20, 2026 rebuild) sends plain strings: tell it to reload.
      for (const u of Object.values(units) as any[]) {
        if (!u || typeof u !== "object" || typeof u.v !== "string" || u.v.length > 60_000) return out({ error: "reload" }, 409);
      }
      const name = String(body.name ?? "Guest").slice(0, 24);
      const cid = String(body.cid ?? "").replace(/[^a-z0-9]/gi, "").slice(0, 24);
      if (!cid) return out({ error: "reload" }, 409);
      const { data, error } = await db.rpc("park_agenda_apply", {
        p_name: name, p_cid: cid, p_units: units, p_adds: adds, p_dels: dels, p_presence: body.presence ?? {},
      });
      if (error) return out({ error: error.message }, 500);
      conflicts = (data?.conflicts ?? []) as string[];
    }
    const { data, error } = await db.from("park_agenda").select("units,adds,dels,presence,attendees,rev").eq("id", ID).single();
    if (error) return out({ error: error.message }, 500);
    const cutoff = Date.now() / 1000 - PRESENCE_TTL_S;
    const presence: Record<string, unknown> = {};
    for (const [c, p] of Object.entries((data.presence ?? {}) as Record<string, any>)) if (p && p.ts > cutoff) presence[c] = p;
    return out({ ...data, presence, conflicts });
  } catch (e) {
    return out({ error: String(e) }, 400);
  }
});
