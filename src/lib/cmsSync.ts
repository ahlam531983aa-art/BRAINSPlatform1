import { CURRENT_BACKEND_URL } from '@/lib/api';
export const CMS_SYNC_KEY = `brains:changes:${CURRENT_BACKEND_URL}`;
export function announceCmsChange() {
  window.dispatchEvent(new Event('brains_data_changed'));
  if (typeof BroadcastChannel !== 'undefined') {
    const channel = new BroadcastChannel(CMS_SYNC_KEY);
    channel.postMessage({ type: 'cms-saved' });
    channel.close();
  }
  try { localStorage.setItem(CMS_SYNC_KEY, `${Date.now()}:${crypto.randomUUID()}`); }
  catch { console.warn('Tab storage is unavailable; server revision polling remains active.'); }
}
