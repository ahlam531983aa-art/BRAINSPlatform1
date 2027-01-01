import { useEffect,useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useApp } from '@/contexts/AppContext';
import { checked,supabase } from '@/lib/api';
export default function OwnerPreferencesSync(){
 const {currentUser,theme,toggleTheme}=useApp();const applied=useRef<string>();
 const query=useQuery({queryKey:['cms','preferences',currentUser?.id],enabled:!!currentUser,queryFn:async()=>checked(await supabase.from('cms_preferences').select('data').eq('user_id',currentUser!.id).maybeSingle()) as {data:{theme?:string}}|null});
 useEffect(()=>{if(query.data?.data.theme&&applied.current!==query.data.data.theme){applied.current=query.data.data.theme;if(query.data.data.theme!==theme)toggleTheme();}},[query.data,theme,toggleTheme]);
 return null;
}
