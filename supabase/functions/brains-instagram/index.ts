import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { corsHeaders,json } from '../_shared/cors.ts';
import { requiredConfig,authorizeUrl,exchangeCode,profile } from './meta.ts';
import { encryptToken } from './crypto.ts';
import { syncInstagram,renewInstagram } from './sync.ts';
const base=Deno.env.get('SUPABASE_URL')||'';
const redirect=`${base}/functions/v1/brains-instagram?callback=1`;
const admin=createClient(base,Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')||'');
function check(result:{error:{message:string}|null}){if(result.error)throw new Error(result.error.message);}
function callbackPage(success:boolean){return new Response(`<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><title>BRAINS Instagram</title><body><h1>${success?'اكتمل التفويض وحُفظ الاتصال بأمان':'تعذر إكمال التفويض. راجع الخطأ في لوحة الإدارة.'}</h1><p>يمكنك العودة إلى لوحة الجمعية وإغلاق هذه النافذة.</p><script>if(window.name==='brains-instagram-connect')setTimeout(()=>window.close(),1500)</script></body></html>`,{headers:{...corsHeaders,'Content-Type':'text/html;charset=utf-8'}});}
serve(async(req)=>{
  if(req.method==='OPTIONS')return new Response('ok',{headers:corsHeaders});
  const url=new URL(req.url);let callback=url.searchParams.get('callback')==='1';
  try{
    if(callback){
      const state=url.searchParams.get('state');const secret=await admin.from('cms_integration_secrets').select('*').eq('id','instagram').eq('state',state||'').single();check(secret);if(!secret.data?.state||new Date(secret.data.state_expires_at).getTime()<Date.now())throw new Error('انتهت صلاحية طلب الربط أو رمز الحالة غير صحيح');
      check(await admin.from('cms_integration_secrets').update({state:null,state_expires_at:null}).eq('id','instagram').eq('state',state));
      if(url.searchParams.has('error'))throw new Error('لم يُمنح التفويض من Meta');const code=url.searchParams.get('code');if(!code)throw new Error('رمز تفويض Meta غير موجود');
      const token=await exchangeCode(code,redirect);const account=await profile(token.access_token);if(account.account_type&&!['BUSINESS','MEDIA_CREATOR','CREATOR'].includes(account.account_type))throw new Error('يلزم حساب Business أو Creator');if(account.username.toLowerCase()!=='bahrainbrains')throw new Error('يرجى ربط حساب الجمعية الرسمي bahrainbrains فقط');
      check(await admin.from('cms_integration_secrets').update({encrypted_token:await encryptToken(token.access_token),cron_secret:crypto.randomUUID()+crypto.randomUUID()}).eq('id','instagram'));
      check(await admin.from('cms_integrations').upsert({id:'instagram',username:account.username,status:'connected',expires_at:new Date(Date.now()+token.expires_in*1000).toISOString(),last_error:null}));
      const schedule=await admin.rpc('cms_enable_instagram_schedule',{public_anon_key:Deno.env.get('SUPABASE_ANON_KEY')||''});if(schedule.error)check(await admin.from('cms_integrations').update({schedule_status:'error',last_error:'تفويض الحساب نجح، لكن جدولة المزامنة تعذرت: '+schedule.error.message}).eq('id','instagram'));
      return callbackPage(true);
    }
    const body=await req.json();const action=body.action||'status';
    const cron=req.headers.get('x-cms-cron');let allowedCron=false;
    if(cron){const expected=Deno.env.get('INSTAGRAM_SCHEDULER_SECRET');allowedCron=!!expected&&expected===cron;}
    if(!allowedCron){const authorization=req.headers.get('Authorization')||'';const token=authorization.replace(/^Bearer\s+/i,'');const {data,error}=await admin.auth.getUser(token);if(error||!data.user)return json({error:'تسجيل الدخول الموثق مطلوب'},401);const role=await admin.from('cms_roles').select('role,is_active').eq('user_id',data.user.id).single();if(role.data?.role!=='owner'||role.data.is_active===false)return json({error:'صلاحية المالك مطلوبة'},403);}
    if(allowedCron&&action!=='sync')return json({error:'الجدولة للمزامنة فقط'},403);
    if(allowedCron){const claim=await admin.rpc('brains_claim_instagram_sync');check(claim);if(!claim.data)return json({skipped:true});}
    if(action==='status'){const integration=await admin.from('cms_integrations').select('*').eq('id','instagram').maybeSingle();check(integration);return json({integration:integration.data,missing_keys:requiredConfig(),redirect_uri:redirect,supported_scope:'instagram_business_basic',scheduler_ready:!!Deno.env.get('INSTAGRAM_SCHEDULER_SECRET'),scheduler_endpoint:`${base}/functions/v1/brains-instagram`});}
    if(action==='start'){if(requiredConfig().length)return json({error:'لم يُجهز تطبيق Meta بعد. الأسرار المطلوبة: '+requiredConfig().join(', ')},400);const state=crypto.randomUUID()+crypto.randomUUID();check(await admin.from('cms_integration_secrets').upsert({id:'instagram',state,state_expires_at:new Date(Date.now()+600000).toISOString()}));return json({url:authorizeUrl(state,redirect)});}
    if(action==='disconnect'){check(await admin.from('cms_integration_secrets').update({encrypted_token:null,state:null,cron_secret:null}).eq('id','instagram'));check(await admin.from('cms_integrations').update({status:'disconnected',schedule_status:'paused',auto_publish:false,sync_enabled:false}).eq('id','instagram'));return json({disconnected:true});}
    if(action==='rules'){const limit=Math.max(1,Math.min(100,Number(body.limit)||50));check(await admin.from('cms_integrations').update({auto_publish:false,auto_publish_rules:[],sync_enabled:Boolean(body.enabled),sync_limit:limit,sync_interval_minutes:[5,15,60,1440].includes(Number(body.interval))?Number(body.interval):15,next_sync:new Date().toISOString(),schedule_status:body.enabled?'external_scheduler_required':'paused'}).eq('id','instagram'));return json({saved:true});}
    if(action==='refresh')return json(await renewInstagram(admin));
    if(action==='sync'){const result=await syncInstagram(admin);return json(result);}
    return json({error:'إجراء غير مدعوم'},400);
  }catch(error){const message=error instanceof Error?error.message:'تعذر الاتصال بإنستجرام';console.error('Instagram integration operation failed');await admin.from('cms_integrations').upsert({id:'instagram',last_error:message});return callback?callbackPage(false):json({error:message},400);}
});
