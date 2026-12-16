import type { APIRoute } from 'astro';
import { loadContests } from '../lib/contests';

/** Static build artifact with all resolved contest configurations. */
export const GET: APIRoute = async () => {
  const contests = await loadContests();

  return new Response(JSON.stringify(contests), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};
