import { useQuery } from '@tanstack/react-query';
import { checked, supabase } from '@/lib/api';
import type { ManagedPerson } from '@/types/management';
export function useManagedPeople(group: 'board' | 'credits') {
  return useQuery({ queryKey: ['cms', 'public-people', group],
    queryFn: async () => checked(await supabase.from('brains_people').select('id,name,position,bio,image_url,sort_order,published,group_key').eq('group_key', group).eq('published', true).order('sort_order')) as ManagedPerson[],
    refetchInterval: 30000 });
}
