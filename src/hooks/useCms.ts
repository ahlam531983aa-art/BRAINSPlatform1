import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { getSettings, getItems, getEvents } from '@/lib/cms';
import type { ContentKind } from '@/types/cms';
import { useApp } from '@/contexts/AppContext';
import { announceCmsChange } from '@/lib/cmsSync';
export const useSiteSettings = () => useQuery({ queryKey: ['cms','settings'], queryFn: getSettings, refetchInterval: 30000 });
export const useCmsItems = (kind?: ContentKind, publicOnly = true) => useQuery({ queryKey: ['cms','items',kind,publicOnly], queryFn: () => getItems(kind, publicOnly), refetchInterval: 30000 });
export const useEvents = (publicOnly = true) => useQuery({ queryKey: ['cms','events',publicOnly], queryFn: () => getEvents(publicOnly), refetchInterval: 30000 });
export function useCmsMutation<T>(mutationFn: (input: T) => Promise<unknown>, onSaved?: () => void) {
  const client = useQueryClient(); const { t } = useApp();
  return useMutation({ mutationFn, onSuccess: async () => { announceCmsChange(); await client.invalidateQueries({ predicate:query=>query.queryKey[0]!=='public-revision' }); console.log('CMS save confirmed; active queries refreshed'); toast.success(t('حُفظت العملية وتم تحديث العرض من الخادم', 'Saved and refreshed from the server')); onSaved?.(); }, onError: (error: Error) => toast.error(error.message) });
}
