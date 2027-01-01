import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useApp } from '@/contexts/AppContext';
import { useCmsMutation } from '@/hooks/useCms';
import { saveChallenge } from '@/lib/community';
import type { Challenge } from '@/types/community';
import type { YoungAsset } from '@/types/management';
import MediaUpload from '@/components/forms/MediaUpload';
import PortfolioUpload from '@/components/forms/PortfolioUpload';
const url=z.string().refine(v=>!v||/^https:\/\/[^\s]+$/.test(v),'رابط HTTPS مطلوب');
const schema=z.object({title:z.string().trim().min(2).max(240),description:z.string().max(12000),story:z.string().max(24000),question:z.string().max(6000),game_url:url,youtube_url:url.refine(v=>!v||/^https:\/\/(www\.)?(youtube\.com\/(watch\?|embed\/|shorts\/)|youtu\.be\/)/.test(v),'رابط YouTube مطلوب'),cover_url:url,starts_at:z.string().min(1),ends_at:z.string().min(1),publish_at:z.string().min(1),status:z.enum(['draft','published','scheduled','archived']),audience:z.string(),rules:z.string().max(6000),selection_rules:z.string().max(6000),comments_privacy:z.enum(['private','public']),allow_attachments:z.boolean(),paused:z.boolean(),allow_early_winners:z.boolean(),sort_order:z.coerce.number().int(),gift_design:z.enum(['ribbon','stars','image']),gift_image:url,assets:z.array(z.custom<YoungAsset>()).max(20)}).refine(v=>Date.parse(v.ends_at)>Date.parse(v.starts_at),{path:['ends_at'],message:'النهاية يجب أن تكون بعد البداية'});
type Values=z.input<typeof schema>;
function localTime(iso:string){const date=new Date(iso);return new Date(date.getTime()-date.getTimezoneOffset()*60000).toISOString().slice(0,16);}
interface Props {initial:Partial<Challenge>;onClose:()=>void}
export default function ChallengeForm({initial,onClose}:Props){
 const {currentUser}=useApp();const form=useForm<Values>({resolver:zodResolver(schema),defaultValues:{title:'',description:'',story:'',question:'',game_url:'',youtube_url:'',cover_url:'',status:'draft',audience:'',rules:'',selection_rules:'',comments_privacy:'private',allow_attachments:false,paused:false,allow_early_winners:false,sort_order:0,gift_design:'ribbon',gift_image:'',assets:[],...initial,starts_at:localTime(initial.starts_at||new Date().toISOString()),ends_at:localTime(initial.ends_at||new Date(Date.now()+86400000).toISOString()),publish_at:localTime(initial.publish_at||new Date().toISOString())}});
 const save=useCmsMutation((values:z.output<typeof schema>)=>saveChallenge({...values,id:initial.id,starts_at:new Date(values.starts_at).toISOString(),ends_at:new Date(values.ends_at).toISOString(),publish_at:values.status==='published'?new Date().toISOString():new Date(values.publish_at).toISOString()},currentUser!.id),onClose);
 const assets=form.watch('assets');
 return <section className="editor-panel"><div className="editor-heading"><h2>{initial.id?'تعديل التحدي':'إنشاء تحدٍ مجتمعي'}</h2><button className="btn-outline" onClick={onClose}>إغلاق</button></div><form className="admin-form" onSubmit={form.handleSubmit(v=>save.mutate(schema.parse(v)))}>
 <label>عنوان التحدي<input {...form.register('title')}/></label><label>الوصف وتعليمات المشاركة<textarea rows={3} {...form.register('description')}/></label><label>قصة أو محتوى نصي<textarea rows={5} {...form.register('story')}/></label><label>السؤال أو اللغز<textarea rows={2} {...form.register('question')}/></label>
 <div className="form-two"><label>رابط اللعبة HTTPS<input dir="ltr" {...form.register('game_url')}/></label><label>رابط YouTube<input dir="ltr" {...form.register('youtube_url')}/></label></div>
 <MediaUpload label="رفع غلاف التحدي" onUploaded={value=>form.setValue('cover_url',value,{shouldDirty:true})}/>{form.watch('cover_url')&&<img className="brand-preview" src={form.watch('cover_url')} alt="غلاف التحدي"/>}
 <PortfolioUpload bucket="brains-challenge-files" label="رفع صور ومرفقات PDF أو Word — 10MB لكل ملف" accept="image/jpeg,image/png,image/webp,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document" onUploaded={rows=>form.setValue('assets',[...form.getValues('assets'),...rows],{shouldDirty:true})}/>
 {assets.map((asset,index)=><div className="asset-row" key={asset.url}><strong>{asset.label}</strong><button type="button" className="btn-outline" onClick={()=>form.setValue('assets',assets.filter((_,i)=>i!==index),{shouldDirty:true})}>إزالة من التحدي دون حذف الملف</button></div>)}
 <div className="form-three"><label>بداية المشاركة<input type="datetime-local" {...form.register('starts_at')}/></label><label>نهاية المشاركة<input type="datetime-local" {...form.register('ends_at')}/></label><label>موعد النشر المجدول<input type="datetime-local" {...form.register('publish_at')}/></label></div>
 <div className="form-two"><label>حالة النشر<select {...form.register('status')}><option value="draft">مسودة</option><option value="published">نشر فورًا</option><option value="scheduled">نشر مجدول</option><option value="archived">محذوف من العرض / محفوظ بالأرشيف</option></select></label><label>الفئة العمرية أو المستهدفة<input {...form.register('audience')}/></label></div>
 <label>شروط المشاركة<textarea {...form.register('rules')}/></label><label>طريقة اختيار الفائز<textarea {...form.register('selection_rules')}/></label>
 <div className="form-two"><label>خصوصية المشاركات والتعليقات<select {...form.register('comments_privacy')}><option value="private">خاصة — صاحب التعليق والمالك فقط</option><option value="public">عامة — المستخدمون المسجلون</option></select></label><label>ترتيب العرض<input type="number" {...form.register('sort_order')}/></label></div>
 <label className="checkbox-label"><input type="checkbox" {...form.register('allow_attachments')}/>السماح بإرفاق إجابة — حتى خمسة ملفات</label><label className="checkbox-label"><input type="checkbox" {...form.register('paused')}/>إيقاف المشاركة مؤقتًا</label><label className="checkbox-label"><input type="checkbox" {...form.register('allow_early_winners')}/>أجيز صراحة اختيار وإعلان الفائز قبل النهاية</label>
 <h3>تصميم صندوق الهدايا</h3><label>التصميم<select {...form.register('gift_design')}><option value="ribbon">صندوق الشريط</option><option value="stars">صندوق النجوم</option><option value="image">صورتي الخاصة</option></select></label><MediaUpload label="رفع صورة صندوق الهدايا" onUploaded={value=>form.setValue('gift_image',value,{shouldDirty:true})}/>
 {Object.entries(form.formState.errors).map(([key,error])=><p key={key} className="field-error" role="alert">{key}: {error?.message||'راجع هذا الحقل'}</p>)}
 <button className="btn-primary" disabled={save.isPending||!currentUser}>حفظ التحدي</button></form></section>;
}
