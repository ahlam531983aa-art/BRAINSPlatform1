import { serviceClient } from '../_shared/ownerAuth.ts';
import { json } from '../_shared/cors.ts';
type Admin=ReturnType<typeof serviceClient>;
const ROLES=['member','content_manager','events_manager'];
const RESOURCES=['members','events','event_registrations','courses','researchers','cms_items','financial_transactions','cms_invoices','cms_payments','cms_certificates','cms_tasks','cms_partnerships'];
function permissionsOf(value:unknown){if(!value||typeof value!=='object'||Array.isArray(value))return {};const permissions:Record<string,string[]>={};for(const [resource,ops] of Object.entries(value)){if(!RESOURCES.includes(resource)||!Array.isArray(ops)||ops.some(o=>!['select','insert','update','delete'].includes(o)))throw new Error('صلاحيات غير صالحة');permissions[resource]=[...new Set(ops)] as string[];}return permissions;}
export async function handleAccounts(admin:Admin,actor:string,payload:Record<string,unknown>){
 const action=String(payload.action||'');
 const password=typeof payload.password==='string'?payload.password:'';
 if((action==='create'||password)&&(password.length<6||password.length>128))return json({error:'كلمة المرور مطلوبة للحساب الجديد: من 6 إلى 128 حرفًا'},400);
 if(action==='list'){
  const profiles=await admin.from('user_profiles').select('id,email,username');const roles=await admin.from('cms_roles').select('*');const permissions=await admin.from('brains_account_permissions').select('*');
  if(profiles.error||roles.error||permissions.error)throw new Error('تعذر قراءة الحسابات');
  const accounts=[];for(const profile of profiles.data){const role=roles.data.find(r=>r.user_id===profile.id);const permission=permissions.data.find(p=>p.user_id===profile.id);const detail=await admin.auth.admin.getUserById(profile.id);if(detail.error)throw new Error('تعذر قراءة بيانات المستخدم');const meta=detail.data.user.user_metadata;accounts.push({...profile,fullNameAr:meta.fullNameAr||meta.full_name||profile.username,fullNameEn:meta.fullNameEn||'',phone:meta.phone||'',role:role?.role||'member',is_active:role?.is_active!==false,title:permission?.title||'',permissions:permission?.permissions||{},deleted_at:permission?.deleted_at||null});}return json({accounts});
 }
 let id=String(payload.id||'');
 if(action!=='create'){
  const target=await admin.from('cms_roles').select('role').eq('user_id',id).single();
  if(target.error||target.data.role==='owner'||id===actor)return json({error:'حساب المالك محمي ولا يمكن تعديله أو تعطيله من إدارة المستخدمين'},403);
 }
 if(action==='create'||action==='update'){
  const email=String(payload.email||'').trim().toLowerCase();const name=String(payload.fullNameAr||payload.name||'').trim();const role=String(payload.role||'');
  if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)||name.length<2||!ROLES.includes(role))return json({error:'راجع الاسم والبريد والدور'},400);
  const permissions=permissionsOf(payload.permissions);const metadata={username:name,fullNameAr:name,fullNameEn:String(payload.fullNameEn||''),phone:String(payload.phone||'')};
  if(action==='create'){const result=await admin.auth.admin.createUser({email,password,email_confirm:false,user_metadata:metadata});if(result.error)throw result.error;id=result.data.user.id;}
  else {const result=await admin.auth.admin.updateUserById(id,{email,user_metadata:metadata,...(password?{password}:{})});if(result.error)throw result.error;}
  const assigned=await admin.from('cms_roles').update({role}).eq('user_id',id).neq('role','owner').select().single();if(assigned.error)throw new Error('حُفظ الحساب ولم يكتمل تحديث الدور؛ راجعه قبل إعادة العملية');
  const saved=await admin.from('brains_account_permissions').upsert({user_id:id,title:String(payload.title||''),permissions,updated_at:new Date().toISOString()});if(saved.error)throw new Error('حُفظ الحساب ولم يكتمل حفظ الصلاحيات؛ راجع القائمة');
 }else if(action==='set_active'||action==='archive'){
  if(action==='set_active'&&typeof payload.active!=='boolean')return json({error:'طلب غير صالح'},400);
  const active=action==='archive'?false:payload.active===true;
  const auth=await admin.auth.admin.updateUserById(id,{ban_duration:active?'none':'876000h'});if(auth.error)throw auth.error;
  const state=await admin.from('cms_roles').update({is_active:active}).eq('user_id',id).neq('role','owner');if(state.error)throw state.error;
  if(action==='archive'){const saved=await admin.from('brains_account_permissions').upsert({user_id:id,permissions:{},deleted_at:new Date().toISOString()});if(saved.error)throw saved.error;}
  else if(active){const restored=await admin.from('brains_account_permissions').update({deleted_at:null}).eq('user_id',id);if(restored.error)throw restored.error;}
 }else return json({error:'عملية غير مدعومة'},400);
 const audit=await admin.from('cms_activity_log').insert({user_id:actor,action:`account_${action}`,entity:'user_profiles',entity_id:id});if(audit.error)throw new Error('حُفظت العملية؛ تعذر تسجيل التدقيق');
 return json({ok:true,id});
}
