import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useApp } from '@/contexts/AppContext';
import { useCmsMutation } from '@/hooks/useCms';
import { checked,supabase } from '@/lib/api';
import type { ChallengeGift } from '@/types/community';
import MediaUpload from '@/components/forms/MediaUpload';
const schema=z.object({name:z.string().trim().min(2,'اسم الهدية مطلوب'),description:z.string().max(6000),image_url:z.string(),archived:z.boolean()});
interface Props {challengeId:string;initial:Partial<ChallengeGift>;onClose:()=>void}
export default function ChallengeGiftForm({challengeId,initial,onClose}:Props){const {currentUser}=useApp();const form=useForm<z.infer<typeof schema>>({resolver:zodResolver(schema),defaultValues:{name:'',description:'',image_url:'',archived:false,...initial}});const save=useCmsMutation((v:z.infer<typeof schema>)=>{const data={...v,challenge_id:challengeId,user_id:currentUser!.id};return (initial.id?supabase.from('brains_challenge_gifts').update(data).eq('id',initial.id):supabase.from('brains_challenge_gifts').insert(data)).select().single().then(checked);},onClose);
 return <form className="admin-form editor-panel" onSubmit={form.handleSubmit(v=>save.mutate(v))}><h3>{initial.id?'تعديل الهدية':'إضافة هدية'}</h3><label>اسم الهدية<input {...form.register('name')}/></label><label>وصف الهدية<textarea rows={3} {...form.register('description')}/></label><MediaUpload label="رفع صورة الهدية" onUploaded={value=>form.setValue('image_url',value)}/>{form.watch('image_url')&&<img className="brand-preview" src={form.watch('image_url')} alt="الهدية"/>}<label className="checkbox-label"><input type="checkbox" {...form.register('archived')}/>حذف من الهدايا المتاحة مع حفظ سجل الجوائز السابقة</label>{form.formState.errors.name&&<p className="field-error" role="alert">{form.formState.errors.name.message}</p>}<div className="row-actions"><button className="btn-primary" disabled={save.isPending}>حفظ الهدية</button><button type="button" className="btn-outline" onClick={onClose}>إغلاق</button></div></form>;
}
