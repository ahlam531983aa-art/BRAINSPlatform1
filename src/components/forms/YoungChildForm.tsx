import { useApp } from '@/contexts/AppContext';
import { FormProvider,useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useCmsMutation } from '@/hooks/useCms';
import { checked,supabase } from '@/lib/api';
import { childSchema,type YoungChildValues } from '@/lib/youngValidation';
import type { YoungChild } from '@/types/management';
import MediaUpload from '@/components/forms/MediaUpload';
import GuardianConsentFields from '@/components/forms/GuardianConsentFields';
import GuardianConsentHistory from '@/components/features/GuardianConsentHistory';
interface Props {child:Partial<YoungChild>;onClose:()=>void}
export default function YoungChildForm({child,onClose}:Props){
 const {t}=useApp();const form=useForm<YoungChildValues>({resolver:zodResolver(childSchema),defaultValues:{name:'',name_en:'',country:'',honorary_title:'',bio:'',talents:'',interests:'',skills:'',image_url:'',sort_order:0,published:false,featured:false,...child,age:child.age??'',record_consent:false,consent:{guardian_name:'',agreed_on:new Date().toISOString().slice(0,10),scopes:[],document_path:'',notes:''}}});
 const save=useCmsMutation(async(v:YoungChildValues)=>{const {consent,record_consent,...values}=childSchema.parse(v);return checked(await supabase.rpc('brains_save_child',{payload:{...values,id:child.id,age:values.age===''?null:values.age},consent_record:record_consent?consent:null}));},onClose);
 const image=form.watch('image_url');
 return <section className="editor-panel"><div className="editor-heading"><h2>{t(child.id?'تعديل ملف البرعم':'إضافة برعم جديد',child.id?'Edit innovator profile':'Add young innovator')}</h2><button type="button" className="btn-outline" onClick={onClose}>{t('إغلاق','Close')}</button></div>
 <FormProvider {...form}><form className="admin-form" onSubmit={form.handleSubmit(v=>save.mutate(v))}>
 <div className="form-two">{([['name','الاسم الكامل'],['name_en','الاسم بالإنجليزية'],['age','العمر (من 1 إلى 18)'],['country','الدولة'],['honorary_title','الصفة التقديرية'],['sort_order','ترتيب الظهور']] as const).map(([key,label])=><label key={key}>{t(label,({name:'Full name',name_en:'English name',age:'Age (1–18)',country:'Country',honorary_title:'Honorary title',sort_order:'Display order'} as Record<string,string>)[key])}<input type={['age','sort_order'].includes(key)?'number':'text'} {...form.register(key)}/>{form.formState.errors[key]&&<span className="field-error" role="alert">{t('راجع هذا الحقل','Check this field')}</span>}</label>)}</div>
 <label>{t('رابط صورة شخصية HTTPS','Profile image HTTPS URL')}<input type="url" {...form.register('image_url')}/></label>{image&&<img className="file-thumbnail" src={image} alt={t('معاينة الصورة الشخصية','Profile image preview')}/>}
 <MediaUpload label={t('رفع الصورة الشخصية أو استبدالها','Upload or replace profile image')} onUploaded={url=>form.setValue('image_url',url,{shouldDirty:true})}/><button type="button" className="btn-outline" onClick={()=>form.setValue('image_url','',{shouldDirty:true})}>{t('إزالة الصورة من الملف','Remove profile image')}</button>
 {([['bio','نبذة عني'],['talents','مواهبي — افصل بين المواهب بفاصلة'],['interests','اهتماماتي'],['skills','مهاراتي']] as const).map(([key,label])=><label key={key}>{t(label,({bio:'About me',talents:'My talents — comma separated',interests:'My interests',skills:'My skills'} as Record<string,string>)[key])}<textarea rows={3} {...form.register(key)}/>{form.formState.errors[key]&&<span className="field-error" role="alert">{t('راجع هذا الحقل','Check this field')}</span>}</label>)}
 <GuardianConsentFields/><label className="checkbox-label"><input type="checkbox" {...form.register('published')}/>{t('نشر الصفحة الشخصية بعد التحقق من نطاق الموافقة','Publish profile after checking consent scope')}</label><label className="checkbox-label"><input type="checkbox" {...form.register('featured')}/>{t('برعم مميز على الصفحة الرئيسية','Featured innovator on the homepage')}</label>
 <p className="muted-copy">{t('لا تضف عنوان الطفل أو بيانات الاتصال. احفظ مسودة إذا لم تُسجل الموافقة بعد؛ تعديل الملف لا يحذف الأعمال السابقة.','Do not add the child’s address or contact details. Save a draft if consent is not yet recorded; editing preserves existing work.')}</p><button type="submit" className="btn-primary" disabled={save.isPending}>{t(save.isPending?'جاري الحفظ…':'حفظ الملف والموافقة في قاعدة البيانات',save.isPending?'Saving…':'Save profile and consent')}</button>
 </form></FormProvider>{child.id&&<GuardianConsentHistory childId={child.id} name={child.name||t('الطفل','Child')}/>}</section>;
}
