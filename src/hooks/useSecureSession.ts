import { useState,useEffect,useCallback,useRef } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import type { User as BackendUser } from '@supabase/supabase-js';
import type { User } from '@/types';
import { supabase,backendConfigured } from '@/lib/api';
import { authService,mapSupabaseUser } from '@/lib/auth';
import { toast } from 'sonner';
export function useSecureSession(language:string){
 const queryClient=useQueryClient();const sessionId=useRef<string|null>(null);const [currentUser,setCurrentUser]=useState<User|null>(null);const [authLoading,setLoading]=useState(true);
 useEffect(()=>{let mounted=true;if(!backendConfigured){setLoading(false);return;}
  const apply=(user:BackendUser|null)=>{if(!mounted)return;const id=user?.id||null;if(id!==sessionId.current){queryClient.clear();sessionId.current=id;}setCurrentUser(user?mapSupabaseUser(user):null);setLoading(false);};
  void supabase.auth.getSession().then(({data,error})=>{if(error)toast.error(error.message);apply(data.session?.user||null);});
  const {data:{subscription}}=supabase.auth.onAuthStateChange((_event,session)=>apply(session?.user||null));
  return()=>{mounted=false;subscription.unsubscribe();};
 },[queryClient]);
 const login=useCallback(async(email:string,password:string)=>{const {data,error}=await supabase.auth.signInWithPassword({email,password});if(error)return {success:false,message:language==='ar'?'تعذر تسجيل الدخول: راجع البريد وكلمة المرور. إذا نسيتها استخدم استعادة كلمة المرور.':error.message};setCurrentUser(mapSupabaseUser(data.user));return {success:true,message:''};},[language]);
 const logout=useCallback(()=>{setCurrentUser(null);sessionId.current=null;queryClient.clear();void authService.logout().catch((error:Error)=>toast.error(error.message));},[queryClient]);
 return {currentUser,authLoading,login,logout};
}
