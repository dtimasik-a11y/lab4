import { ApiError } from './recommendation.mjs';

export async function loadOptions(authorization, signal) {
  const { SUPABASE_URL: url, SUPABASE_PUBLISHABLE_KEY: apikey } = process.env;
  if (!url || !apikey) throw new ApiError(503, 'database_not_configured');
  const response = await fetch(new URL('/rest/v1/film_options?select=kind,id,label', url), {
    headers: { authorization, apikey }, signal: AbortSignal.any([signal, AbortSignal.timeout(10000)]),
    redirect: 'error',
  });
  if ([401, 403].includes(response.status)) throw new ApiError(401, 'login_required');
  if (!response.ok) throw new ApiError(503, 'database_unavailable');
  return response.json();
}
