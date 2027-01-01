import { useQuery } from '@tanstack/react-query';
import { useApp } from '@/contexts/AppContext';
import { checked,supabase } from '@/lib/api';
export function usePermissions(){const {currentUser}=useApp();return useQuery({queryKey:['cms','my-permissions',currentUser?.id],enabled:!!currentUser,queryFn:async()=>{const row=checked(await supabase.from('brains_account_permissions').select('permissions,title,deleted_at').eq('user_id',currentUser!.id).maybeSingle());return row?.deleted_at?null:row as {permissions:Record<string,string[]>;title:string}|null;},staleTime:0,refetchInterval:3000,refetchOnMount:'always'});}
