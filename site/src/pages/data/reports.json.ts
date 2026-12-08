import type { APIRoute } from "astro";
import { findings } from "../../lib/data";

// Public, machine-readable feed of all findings (kept for API consumers of the v0.2 site).
export const GET: APIRoute = () =>
  new Response(JSON.stringify(findings.map(({ sourcePath, ...finding }) => finding), null, 2), {
    headers: { "Content-Type": "application/json; charset=utf-8" }
  });
