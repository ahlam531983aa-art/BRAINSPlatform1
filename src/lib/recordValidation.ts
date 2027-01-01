import { z } from 'zod';
import type { RecordConfig } from '@/constants/records';
export function recordSchema(config:RecordConfig){
 const shape:Record<string,z.ZodTypeAny>={};
 for(const field of config.fields){
  if(field.type==='checkbox'){shape[field.key]=z.boolean();continue;}
  let validator:z.ZodTypeAny=z.string().max(field.type==='textarea'?12000:1000);
  if(field.required)validator=z.string().trim().min(1,'هذا الحقل مطلوب').max(12000);
  if(field.type==='number')validator=z.union([z.string(),z.number()]).refine(v=>v===''?!field.required:Number.isFinite(Number(v))&&Number(v)>=(field.min??0)&&(field.max===undefined||Number(v)<=field.max),'راجع المبلغ أو العدد');
  if(field.type==='email')validator=z.string().refine(v=>!v&&!field.required||z.string().email().safeParse(v).success,'أدخل بريدًا صحيحًا');
  if(field.type==='url'||field.type==='link')validator=z.string().refine(v=>!v&&!field.required||/^https:\/\//i.test(v),'أدخل رابط HTTPS');
  if(field.relation)validator=z.string().refine(v=>!v&&!field.required||z.string().uuid().safeParse(v).success,'اختر سجلًا مرتبطًا');
  shape[field.key]=validator;
 }
 return z.object(shape).superRefine((v,context)=>{
  if('pdf_authorized' in v&&v.status==='published'&&v.file_url&&v.pdf_authorized!==true)context.addIssue({code:'custom',path:['pdf_authorized'],message:'أكد تصريح نشر ملف البحث ليظهر في الرئيسية وقسم البحوث'});
  if(v.start_date&&v.end_date&&String(v.end_date)<String(v.start_date))context.addIssue({code:'custom',path:['end_date'],message:'تاريخ النهاية يسبق البداية'});
  if(v.status&&['approved','rejected','honored'].includes(String(v.status))&&'decision_reason' in v&&!String(v.decision_reason||'').trim())context.addIssue({code:'custom',path:['decision_reason'],message:'سبب القرار مطلوب'});
 });
}
