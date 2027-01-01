import { Moon,Sun } from 'lucide-react';
import { useApp } from '@/contexts/AppContext';
import { useServerRole } from '@/hooks/useServerRole';
import { useMutation,useQueryClient } from '@tanstack/react-query';
import { checked,supabase } from '@/lib/api';
import { toast } from 'sonner';
export default function ThemeButton(){const {theme,toggleTheme,t}=useApp();const role=useServerRole();const client=useQueryClient();const save=useMutation({mutationFn:(value:string)=>supabase.rpc('brains_set_theme',{chosen:value}).then(checked),onSuccess:()=>{void client.invalidateQueries({queryKey:['cms','preferences']});},onError:(e:Error)=>toast.error(e.message)});return <button className="site-theme-toggle" aria-label={t(theme==='dark'?'تفعيل الوضع النهاري':'تفعيل الوضع الليلي',theme==='dark'?'Use light mode':'Use dark mode')} disabled={save.isPending} onClick={()=>{const next=theme==='dark'?'light':'dark';toggleTheme();if(role.data==='owner')save.mutate(next);}}>{theme==='dark'?<Sun size={20}/>:<Moon size={20}/>}</button>;}
