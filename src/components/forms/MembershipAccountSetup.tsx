import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';
import { authService } from '@/lib/auth';
import LegalLinks from '@/components/features/LegalLinks';
const schema=z.object({email:z.string().trim().email('أدخل بريدًا صحيحًا'),password:z.string().min(6,'كلمة المرور 6 أحرف على الأقل').max(128),confirmPassword:z.string(),token:z.string()}).refine(v=>v.password===v.confirmPassword,{path:['confirmPassword'],message:'كلمتا المرور غير متطابقتين'});
interface Props {onStart:()=>void;onComplete:()=>void}
export default function MembershipAccountSetup({onStart,onComplete}:Props){
 const [sent,setSent]=useState(false);const form=useForm<z.infer<typeof schema>>({resolver:zodResolver(schema),defaultValues:{email:'',password:'',confirmPassword:'',token:''}});
 const action=useMutation({mutationFn:async(v:z.infer<typeof schema>)=>{if(!sent){await authService.sendOtp(v.email);onStart();setSent(true);return 'sent';}if(!/^\d{4}$/.test(v.token))throw new Error('أدخل رمز البريد المكون من 4 أرقام');await authService.verify(v.email,v.token,v.password);return 'verified';},onSuccess:result=>{if(result==='sent')toast.success('أُرسل رمز التفعيل إلى بريدك');else{form.reset();toast.success('تم تفعيل بريدك وحفظ كلمة المرور؛ أكمل طلب العضوية');onComplete();}},onError:(error:Error)=>toast.error(error.message)});
 return <section className="editor-panel"><h2>إنشاء حساب وتعيين كلمة المرور</h2><p>تُستخدم كلمة المرور لدخول المنصة ومتابعة طلبك. يجب تأكيد البريد قبل إرسال العضوية، ولا تُحفظ كلمة المرور مع بيانات الطلب.</p>
 <form className="admin-form" onSubmit={form.handleSubmit(v=>action.mutate(v))}><label>البريد الإلكتروني<input type="email" dir="ltr" readOnly={sent} {...form.register('email')}/>{form.formState.errors.email&&<span className="field-error">{form.formState.errors.email.message}</span>}</label><div className="form-two"><label>كلمة المرور<input type="password" autoComplete="new-password" {...form.register('password')}/>{form.formState.errors.password&&<span className="field-error">{form.formState.errors.password.message}</span>}</label><label>تأكيد كلمة المرور<input type="password" autoComplete="new-password" {...form.register('confirmPassword')}/>{form.formState.errors.confirmPassword&&<span className="field-error">{form.formState.errors.confirmPassword.message}</span>}</label></div>
 {sent&&<label>رمز تفعيل البريد — 4 أرقام<input autoComplete="one-time-code" inputMode="numeric" maxLength={4} {...form.register('token')}/></label>}<button type="submit" className="site-button primary" disabled={action.isPending}>{action.isPending?'جاري الاتصال…':sent?'تأكيد البريد وحفظ كلمة المرور':'إرسال رمز تفعيل البريد'}</button>{sent&&<button type="button" className="btn-outline" disabled={action.isPending} onClick={()=>{setSent(false);form.setValue('token','');}}>تغيير البريد أو طلب رمز جديد</button>}</form><LegalLinks/><Link className="site-link" to="/login">لديك حساب؟ تسجيل الدخول</Link></section>;
}
