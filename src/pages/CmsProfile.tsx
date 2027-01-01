import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useApp } from '@/contexts/AppContext';
import { authService } from '@/lib/auth';
import { useCmsMutation } from '@/hooks/useCms';
import MediaUpload from '@/components/forms/MediaUpload';
const schema=z.object({fullNameAr:z.string().trim().min(2).max(160),fullNameEn:z.string().max(160),username:z.string().min(2).max(80),phone:z.string().max(40),avatar_url:z.string()});
type Values=z.infer<typeof schema>;
export default function CmsProfile(){
 const {currentUser,t}=useApp();const form=useForm<Values>({resolver:zodResolver(schema)});
 useEffect(()=>{if(currentUser)form.reset({fullNameAr:currentUser.fullNameAr,fullNameEn:currentUser.fullNameEn,username:currentUser.username,phone:currentUser.phone||'',avatar_url:currentUser.avatar||''});},[currentUser,form]);
 const save=useCmsMutation((v:Values)=>authService.updateProfile(v));
 return <div><h1>{t('ملفي الشخصي','My profile')}</h1><p className="site-notice">{t('لا يغير هذا النموذج بريد المالك أو كلمة المرور أو صلاحيات الدخول الحالية.','This form does not change the owner email, password, or existing login permissions.')}</p>
 <form className="admin-form editor-panel" onSubmit={form.handleSubmit(v=>save.mutate(v))}>
 <p>{currentUser?.email}</p><div className="form-two">{([['fullNameAr','الاسم العربي','Arabic name'],['fullNameEn','الاسم الإنجليزي','English name'],['username','اسم المستخدم','Username'],['phone','الهاتف','Phone']] as const).map(([key,ar,en])=><label key={key}>{t(ar,en)}<input {...form.register(key)}/>{form.formState.errors[key]&&<span className="field-error">{t('راجع الحقل','Check the field')}</span>}</label>)}</div>
 <MediaUpload label={t('رفع الصورة الشخصية','Upload profile photo')} onUploaded={url=>form.setValue('avatar_url',url,{shouldDirty:true})}/>
 <button className="btn-primary" disabled={save.isPending}>{t('حفظ الملف في الخادم','Save profile on server')}</button>
 </form></div>;
}
