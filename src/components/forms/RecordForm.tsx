import { useForm,FormProvider } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import type { RecordConfig } from '@/constants/records';
import { checked,supabase } from '@/lib/api';
import { recordSchema } from '@/lib/recordValidation';
import { useCmsMutation } from '@/hooks/useCms';
import { useApp } from '@/contexts/AppContext';
import RecordFieldControl from '@/components/forms/RecordFieldControl';
interface Props {table:string;config:RecordConfig;initial:Record<string,unknown>;onClose:()=>void}
export default function RecordForm({table,config,initial,onClose}:Props){
 const {t,currentUser}=useApp();
 const defaults=Object.fromEntries(config.fields.map(f=>[f.key,initial[f.key]??(table==='researchers'&&f.key==='status'?'published':f.type==='checkbox'?false:f.type==='number'&&!f.required?0:f.options?.[0]||'')]));
 const form=useForm<Record<string,unknown>>({resolver:zodResolver(recordSchema(config)),defaultValues:defaults});
 const save=useCmsMutation(async(values:Record<string,unknown>)=>{
  const payload=Object.fromEntries(config.fields.map(f=>[f.key,f.type==='number'?(values[f.key]===''?null:Number(values[f.key])):f.type==='date'||f.relation?(values[f.key]||null):values[f.key]]));
  if(!initial.id&&table.startsWith('cms_'))payload.user_id=currentUser!.id;
  const query=initial.id?supabase.from(table).update(payload).eq('id',initial.id):supabase.from(table).insert(payload);
  return checked(await query.select().single());
 },onClose);
 return <FormProvider {...form}><form className="admin-form editor-panel" onSubmit={form.handleSubmit(v=>save.mutate(v))}>
 <div className="editor-heading"><h2>{t(initial.id?'تعديل السجل':'إضافة سجل',initial.id?'Edit record':'Add record')}</h2><button type="button" className="btn-outline" onClick={onClose}>{t('إغلاق','Close')}</button></div>
 {table==='researchers'&&<p className="site-notice">اختر «منشور» وأكد تصريح نشر PDF ليظهر البحث في الرئيسية وقسم البحوث. اختر «مسودة» للاحتفاظ به للإدارة فقط.</p>}
 {['cms_partnerships','cms_nominations'].includes(table)&&<p>{t('وثائق الاتفاقيات والترشيحات المرفوعة هنا محفوظة في حاوية خاصة؛ الشعار والصور الأخرى عامة.','Agreement and nomination documents uploaded here use a private bucket; logos and other images are public.')}</p>}
 <div className="form-two">{config.fields.map(f=><RecordFieldControl key={f.key} field={f} privateFile={f.key==='agreement_url'||(table==='cms_nominations'&&f.key==='file_url')}/>)}</div>
 <button className="btn-primary" disabled={save.isPending}>{save.isPending?t('جاري الحفظ…','Saving…'):t('حفظ في الخادم','Save on server')}</button>
 </form></FormProvider>;
}
