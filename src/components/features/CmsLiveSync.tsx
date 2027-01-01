import { useEffect, useRef } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { checked, supabase, backendConfigured } from '@/lib/api';
import { CMS_SYNC_KEY } from '@/lib/cmsSync';
export default function CmsLiveSync() {
  const client = useQueryClient();
  const previous = useRef<string>();
  const revision = useQuery({ queryKey: ['public-revision'], enabled: backendConfigured,
    queryFn: async () => checked(await supabase.rpc('brains_public_revision')) as string,
    refetchInterval: 3000, refetchOnWindowFocus: true, retry: 1 });
  useEffect(() => {
    if (!revision.data) return;
    if (previous.current && previous.current !== revision.data) void client.invalidateQueries({ predicate:query=>query.queryKey[0]!=='public-revision' });
    previous.current = revision.data;
  }, [revision.data, client]);
  useEffect(() => {
    const refresh = () => { void client.invalidateQueries({ predicate:query=>query.queryKey[0]!=='public-revision' }); void client.invalidateQueries({ queryKey: ['public-revision'] }); };
    const storage = (event: StorageEvent) => { if (event.key === CMS_SYNC_KEY) refresh(); };
    const focus = () => { if (document.visibilityState === 'visible') refresh(); };
    const channel = typeof BroadcastChannel === 'undefined' ? null : new BroadcastChannel(CMS_SYNC_KEY);
    if (channel) channel.onmessage = event => { if (event.data?.type === 'cms-saved') refresh(); };
    window.addEventListener('brains_data_changed', refresh);
    window.addEventListener('storage', storage);
    document.addEventListener('visibilitychange', focus);
    return () => { channel?.close(); window.removeEventListener('brains_data_changed', refresh); window.removeEventListener('storage', storage); document.removeEventListener('visibilitychange', focus); };
  }, [client]);
  return null;
}
