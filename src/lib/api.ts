import { createClient, FunctionsHttpError, type SupabaseClient } from '@supabase/supabase-js';
export const CURRENT_BACKEND_URL = 'https://vhglaumyucztselmvhgl.backend.onspace.ai';
export let backendConfigured = false;
let client: SupabaseClient | undefined;
let publicKey = '';
export function storageConnection() { return { url: CURRENT_BACKEND_URL, key: publicKey }; }
export const supabase = new Proxy({} as SupabaseClient, { get: (_target, property) => {
  if (!client) throw new Error('إعداد اتصال OnSpace Cloud العام غير متاح؛ تحقق من نشر brains-public-config أو متغيرات VITE_SUPABASE.');
  const value = Reflect.get(client, property, client);
  return typeof value === 'function' ? value.bind(client) : value;
} });
export async function initializeBackend() {
  let url = import.meta.env.VITE_SUPABASE_URL;
  let key = import.meta.env.VITE_SUPABASE_ANON_KEY;
  if (!url || !key || url.replace(/\/$/, '') !== CURRENT_BACKEND_URL) {
    try {
      const response = await fetch(`${CURRENT_BACKEND_URL}/functions/v1/brains-public-config`, { cache: 'no-store' });
      if (!response.ok) throw new Error('Public backend configuration request failed');
      const data: { url?: string; anon_key?: string } = await response.json();
      url = data.url; key = data.anon_key;
    } catch { console.warn('Public backend configuration is unavailable; authenticated actions remain disabled.'); return; }
  }
  if (!url || !key || new URL(url).origin !== CURRENT_BACKEND_URL) return;
  publicKey = key;
  client = createClient(url, key, { auth: { flowType: 'pkce', persistSession: true, autoRefreshToken: true } });
  backendConfigured = true;
}
export async function invokeServer<T>(name: string, body: unknown): Promise<T> {
  const { data, error } = await supabase.functions.invoke(name, { body });
  if (error) {
    let message = error.message;
    if (error instanceof FunctionsHttpError) {
      const text = await error.context.text();
      try { const detail = JSON.parse(text) as { error?: string; message?: string }; message = detail.error || detail.message || text; }
      catch { message = text || error.message; }
    }
    throw new Error(message || 'تعذر الاتصال بالخادم');
  }
  if (data?.error) throw new Error(data.error);
  return data as T;
}
export function checked<T>(result: { data: T; error: { message: string } | null }): T {
  if (result.error) throw new Error(result.error.message);
  return result.data;
}
export function safeUrl(value?: string): string {
  if (!value) return '';
  try { const url = new URL(value, 'https://brains.invalid'); return ['https:', 'http:', 'mailto:', 'tel:'].includes(url.protocol) ? value : ''; }
  catch { return ''; }
}
