import { useState } from 'react';
import { useQuery,useMutation } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { checked,supabase,invokeServer } from '@/lib/api';
import { useApp } from '@/contexts/AppContext';
const schema=z.object({prompt:z.string().trim().min(2).max(12000),include_context:z.boolean()});
type Values=z.infer<typeof schema>;
export default function CmsAssistant(){
 const {t,currentUser}=useApp();const [answer,setAnswer]=useState('');
 const pref=useQuery({queryKey:['cms','preferences',currentUser?.id],queryFn:async()=>checked(await supabase.from('cms_preferences').select('data').eq('user_id',currentUser!.id).maybeSingle()) as {data:{ai_enabled:boolean}}|null});
 const form=useForm<Values>({resolver:zodResolver(schema),defaultValues:{prompt:'',include_context:false}});
 const action=useMutation({mutationFn:(v:Values)=>invokeServer<{content:string}>('brains-ai-chat',{messages:[{role:'user',content:v.prompt}],include_context:v.include_context}),onSuccess:data=>setAnswer(data.content),onError:(error:Error)=>toast.error(error.message)});
 return <div><h1>{t('المساعد الإداري الاختياري','Optional administrative assistant')}</h1><p className="site-notice">{t('OnSpace AI / Gemini 3 Flash. لا يُرسل أي سجل شخصي؛ مشاركة أرقام إجمالية فقط باختيار صريح. لا ينفذ المساعد أي تغيير تلقائي.','OnSpace AI / Gemini 3 Flash. No personal records are sent; aggregate statistics are shared only with explicit consent. The assistant never makes automatic changes.')}</p>
 {!pref.data?.data.ai_enabled&&<p className="site-notice">{t('فعّل المساعد من إعدادات التشغيل أولًا.','Enable the assistant in operations settings first.')}</p>}
 <form className="admin-form editor-panel" onSubmit={form.handleSubmit(v=>action.mutate(v))}><label>{t('طلب المساعدة','Your request')}<textarea {...form.register('prompt')}/>{form.formState.errors.prompt&&<span className="field-error">{t('اكتب طلبًا واضحًا','Enter a clear request')}</span>}</label>
 <label className="checkbox-label"><input type="checkbox" {...form.register('include_context')}/>{t('أوافق على إرسال الإحصائيات الإجمالية المصرح بها فقط','I consent to sharing authorized aggregate statistics only')}</label>
 <button className="btn-primary" disabled={action.isPending||!pref.data?.data.ai_enabled}>{action.isPending?t('جاري إعداد المسودة…','Preparing draft…'):t('طلب مساعدة','Request assistance')}</button></form>
 {answer&&<section className="editor-panel"><h2>{t('مسودة تحتاج مراجعتك','Draft for your review')}</h2><p className="long-copy">{answer}</p><button className="btn-outline" onClick={()=>void navigator.clipboard.writeText(answer).then(()=>toast.success(t('تم نسخ المسودة','Draft copied'))).catch(()=>toast.error(t('تعذر النسخ','Unable to copy')))}>{t('نسخ المسودة','Copy draft')}</button></section>}
 </div>;
}
