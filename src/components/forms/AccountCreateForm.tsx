import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { invokeServer } from '@/lib/api';
import { useCmsMutation } from '@/hooks/useCms';
import { useApp } from '@/contexts/AppContext';
const schema=z.object({email:z.string().email(),name:z.string().trim().min(2),role:z.enum(['member','content_manager','events_manager']),password:z.string().min(6,'كلمة المرور 6 أحرف على الأقل').max(128),confirmPassword:z.string()}).refine(v=>v.password===v.confirmPassword,{path:['confirmPassword'],message:'كلمتا المرور غير متطابقتين'});
type Values=z.infer<typeof schema>;
interface Props {onClose:()=>void}
export default function AccountCreateForm({onClose}:Props){
 const {t}=useApp();const form=useForm<Values>({resolver:zodResolver(schema),defaultValues:{email:'',name:'',role:'member',password:'',confirmPassword:''}});
 const save=useCmsMutation((values:Values)=>invokeServer('brains-owner-accounts',{action:'create',email:values.email,name:values.name,role:values.role,password:values.password}),onClose);
 return <form className="admin-form editor-panel" onSubmit={form.handleSubmit(v=>save.mutate(v))}><h2>{t('إضافة حساب خادمي','Add server account')}</h2>
 <p>{t('كلمة المرور تحفظ مشفرة في نظام الدخول، وليست في سجل العضو. يجب تأكيد البريد مرة واحدة برمز OTP من تفعيل الحساب.','The password is stored by the authentication service, not the membership record. Verify the email once using Activate account and its OTP.')}</p>
 <label>{t('الاسم','Name')}<input {...form.register('name')}/>{form.formState.errors.name&&<span className="field-error">{t('الاسم مطلوب','Name is required')}</span>}</label>
 <label>{t('البريد','Email')}<input type="email" {...form.register('email')}/>{form.formState.errors.email&&<span className="field-error">{t('راجع البريد','Check the email')}</span>}</label>
 <label>{t('الدور','Role')}<select {...form.register('role')}><option value="member">{t('عضو','Member')}</option><option value="content_manager">{t('مدير محتوى','Content manager')}</option><option value="events_manager">{t('مسؤول فعاليات','Events manager')}</option></select></label>
 <label>{t('كلمة مرور المستخدم','User password')}<input type="password" autoComplete="new-password" {...form.register('password')}/>{form.formState.errors.password&&<span className="field-error">{form.formState.errors.password.message}</span>}</label><label>{t('تأكيد كلمة المرور','Confirm password')}<input type="password" autoComplete="new-password" {...form.register('confirmPassword')}/>{form.formState.errors.confirmPassword&&<span className="field-error">{form.formState.errors.confirmPassword.message}</span>}</label>
 <div className="row-actions"><button className="btn-primary" disabled={save.isPending}>{t('إنشاء الحساب على الخادم','Create account on server')}</button><button type="button" className="btn-outline" onClick={onClose}>{t('إلغاء','Cancel')}</button></div></form>;
}
