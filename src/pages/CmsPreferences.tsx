import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useApp } from '@/contexts/AppContext';
import { useCmsMutation } from '@/hooks/useCms';
import { checked,supabase } from '@/lib/api';
import QueryState from '@/components/features/QueryState';
const schema=z.object({theme:z.enum(['light','dark']),membership_alerts:z.boolean(),event_alerts:z.boolean(),task_alerts:z.boolean(),ai_enabled:z.boolean()});
type Values=z.infer<typeof schema>;
export default function CmsPreferences(){
 const {currentUser,t,theme,toggleTheme}=useApp();const form=useForm<Values>({resolver:zodResolver(schema),defaultValues:{theme:'light',membership_alerts:true,event_alerts:true,task_alerts:true,ai_enabled:false}});
 const query=useQuery({queryKey:['cms','preferences',currentUser?.id],queryFn:async()=>checked(await supabase.from('cms_preferences').select('data').eq('user_id',currentUser!.id).maybeSingle()) as {data:Values}|null});
 useEffect(()=>{if(query.data)form.reset(query.data.data);},[query.data,form]);
 const save=useCmsMutation(async(v:Values)=>{const row=checked(await supabase.from('cms_preferences').upsert({user_id:currentUser!.id,data:v}).select().single());if(v.theme!==theme)toggleTheme();return row;});
 return <div><h1>{t('إعدادات التشغيل والأمان والمظهر','Operations, security & appearance')}</h1><QueryState loading={query.isLoading} error={query.error}>
 <form className="admin-form editor-panel" onSubmit={form.handleSubmit(v=>save.mutate(v))}><label>{t('مظهر لوحة الإدارة','Admin appearance')}<select {...form.register('theme')}><option value="light">{t('فاتح','Light')}</option><option value="dark">{t('داكن','Dark')}</option></select></label>
 {([['membership_alerts','تنبيهات العضويات','Membership alerts'],['event_alerts','تنبيهات الفعاليات','Event alerts'],['task_alerts','تنبيهات المهام','Task alerts'],['ai_enabled','تفعيل المساعد الإداري الاختياري','Enable optional administrative assistant']] as const).map(([key,ar,en])=><label className="checkbox-label" key={key}><input type="checkbox" {...form.register(key)}/>{t(ar,en)}</label>)}
 <button className="btn-primary" disabled={save.isPending}>{t('حفظ الإعدادات الدائمة','Save persistent preferences')}</button></form></QueryState>
 <section className="editor-panel"><h2>{t('الأمان','Security')}</h2><p>{t('الدخول برمز البريد وكلمة المرور، الجلسات PKCE، والصلاحيات على مستوى الخادم. إعدادات مدة OTP وسياسة كلمات المرور والبريد تُدار من Cloud ← Users ← Auth Settings؛ لا تحفظ مفاتيح الخدمة هنا.','Email OTP/password authentication, PKCE sessions, and server permissions are enforced. OTP expiration, password policy and email settings are managed in Cloud → Users → Auth Settings; never save service credentials here.')}</p></section>
 </div>;
}
