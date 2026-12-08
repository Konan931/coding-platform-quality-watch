import type { APIRoute } from "astro";
import { criteria, personas } from "../../lib/data";

export const GET: APIRoute = () =>
  new Response(JSON.stringify({ criteria, personas }, null, 2), {
    headers: { "Content-Type": "application/json; charset=utf-8" }
  });
