import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import AccountCreateForm from '@/components/forms/AccountCreateForm';
import { checked,supabase,invokeServer } from '@/lib/api';
import { useCmsMutation } from '@/hooks/useCms';
import { useApp } from '@/contexts/AppContext';
import type { CmsRole } from '@/types/cms';
import QueryState from '@/components/features/QueryState';
interface Account {id:string;email:string;username:string;role:CmsRole;is_active:boolean}
import { confirmSite } from '@/lib/confirm';
export default function CmsRoles(){
 const {t}=useApp();const [create,setCreate]=useState(false);
 const active=useCmsMutation((input:{id:string;active:boolean})=>invokeServer('brains-owner-accounts',{action:'set_active',...input}));
 const query=useQuery({queryKey:['cms','accounts'],refetchInterval:30000,queryFn:async()=>{
  const profiles=checked(await supabase.from('user_profiles').select('id,email,username'))||[];
  const roles=checked(await supabase.from('cms_roles').select('user_id,role,is_active'))||[];
  return profiles.map(p=>{const role=roles.find(r=>r.user_id===p.id);return {...p,role:role?.role||'member',is_active:role?.is_active!==false};}) as Account[];
 }});
 const update=useCmsMutation(async(input:{id:string;role:CmsRole})=>checked(await supabase.from('cms_roles').update({role:input.role}).eq('user_id',input.id).select().single()));
 return <div><div className="editor-heading"><h1>{t('حسابات المستخدمين والصلاحيات','User accounts & permissions')}</h1><button className="btn-primary" onClick={()=>setCreate(true)}>{t('إضافة مستخدم','Add user')}</button></div>{create&&<AccountCreateForm onClose={()=>setCreate(false)}/>}
 <p className="site-notice">{t('الحسابات من الخادم فقط؛ لم تُحذف البيانات المحلية السابقة ولم تُستخدم لمنح صلاحيات. المالك الحالي لا يمكن استبداله أو تخفيض دوره.','Accounts come only from the server; legacy browser records are preserved and do not grant privileges. The existing owner cannot be replaced or demoted.')}</p>
 <QueryState loading={query.isLoading} error={query.error} empty={!query.data?.length}>{query.data?.map(a=><article className="admin-content-row" key={a.id}><div><h2>{a.username||a.email}</h2><p>{a.email}</p><p>{a.is_active?t('الدخول مفعل','Login enabled'):t('الدخول معطل','Login suspended')}</p></div>
 <label>{t('الدور','Role')}<select value={a.role} disabled={a.role==='owner'||update.isPending} onChange={e=>update.mutate({id:a.id,role:e.target.value as CmsRole})}>{a.role==='owner'&&<option value="owner">{t('المالك','Owner')}</option>}<option value="member">{t('عضو','Member')}</option><option value="content_manager">{t('مدير محتوى','Content manager')}</option><option value="events_manager">{t('مسؤول فعاليات','Events manager')}</option></select></label>
 {a.role!=='owner'&&<button className="btn-outline" disabled={active.isPending} onClick={()=>{confirmSite(t(a.is_active?'تعطيل دخول المستخدم؟':'إعادة تفعيل دخوله؟',a.is_active?'Suspend this user’s login?':'Reactivate this user’s login?'),()=>active.mutate({id:a.id,active:!a.is_active}));}}>{t(a.is_active?'تعطيل الدخول':'تفعيل الدخول',a.is_active?'Suspend login':'Enable login')}</button>}
 </article>)}</QueryState></div>;
}
