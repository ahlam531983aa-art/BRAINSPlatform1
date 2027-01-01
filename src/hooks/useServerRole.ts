import { useQuery } from '@tanstack/react-query';
import { useApp } from '@/contexts/AppContext';
import { checked, supabase } from '@/lib/api';
import type { CmsRole } from '@/types/cms';
export function useServerRole(){const {currentUser}=useApp();return useQuery({queryKey:['cms','role',currentUser?.id],enabled:Boolean(currentUser),queryFn:async()=>{const row=checked(await supabase.from('cms_roles').select('role,is_active').eq('user_id',currentUser!.id).single());return (row.is_active===false?null:row.role) as CmsRole|null;},staleTime:0,refetchInterval:3000,refetchOnMount:'always'});}
