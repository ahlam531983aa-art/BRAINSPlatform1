import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
export async function authorizeUser(req:Request,ownerOnly=false){
 const url=Deno.env.get('SUPABASE_URL')||'';const key=Deno.env.get('SUPABASE_ANON_KEY')||'';
 const token=req.headers.get('Authorization')?.replace(/^Bearer\s+/i,'')||'';
 const client=createClient(url,key,{global:{headers:{Authorization:`Bearer ${token}`}}});
 const {data:{user},error}=await client.auth.getUser(token);
 if(error||!user)throw new Error('تسجيل الدخول الآمن مطلوب');
 if(ownerOnly){const role=await client.rpc('cms_has_role',{allowed:['owner']});if(role.error||!role.data)throw new Error('المالك فقط يستطيع تنفيذ هذه العملية');}
 return {client,user};
}
export function serviceClient(){return createClient(Deno.env.get('SUPABASE_URL')||'',Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')||'');}
