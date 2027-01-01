import { useQuery } from '@tanstack/react-query';
import { checked,supabase } from '@/lib/api';
export type OwnerStats=Record<string,number>;
export function useOwnerStats(enabled=true){return useQuery({queryKey:['cms','owner-stats'],enabled,queryFn:async()=>checked(await supabase.rpc('cms_dashboard_stats')) as OwnerStats,refetchInterval:30000});}
