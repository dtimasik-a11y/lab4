import { writeFileSync } from 'node:fs';

const url = process.env.SUPABASE_URL?.trim() || '';
const key = process.env.SUPABASE_PUBLISHABLE_KEY?.trim() || '';
const appId = process.env.ONESIGNAL_APP_ID?.trim() || '';
if (url && !/^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/.test(url)) throw Error('Invalid SUPABASE_URL');
if (key && !/^sb_publishable_[\w-]+$/.test(key)) throw Error('Expected a Supabase publishable key');
if (appId && !/^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i.test(appId)) throw Error('Invalid OneSignal App ID');
if (!url || !key) console.warn('Supabase configuration missing. Sign-in will be unavailable.');
writeFileSync('src/environments/public.generated.ts',
  'export const config = ' + JSON.stringify({url, key, appId}) + ';\n');
