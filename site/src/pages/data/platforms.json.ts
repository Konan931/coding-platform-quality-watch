import type { APIRoute } from "astro";
import { profiles, registry } from "../../lib/data";

export const GET: APIRoute = () =>
  new Response(JSON.stringify({ registry, profiles }, null, 2), {
    headers: { "Content-Type": "application/json; charset=utf-8" }
  });
