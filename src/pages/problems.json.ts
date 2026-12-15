import type { APIRoute } from 'astro';
import { loadProblemSummaries } from '../lib/content';

/**
 * Static build artifact containing every problem's immutable id, current
 * slug, metadata and judging version hash. It is embedded into the worker and
 * synced into D1 by CI, never fetched at runtime by the admin dashboard.
 */
export const GET: APIRoute = async () => {
  const problems = await loadProblemSummaries();

  return new Response(JSON.stringify(problems), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};
