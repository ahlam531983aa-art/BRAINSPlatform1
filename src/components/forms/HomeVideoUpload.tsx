import { useId,useState } from 'react';
import { toast } from 'sonner';
import { checked,supabase } from '@/lib/api';
import { useApp } from '@/contexts/AppContext';
import { mediaTime } from '@/lib/video';
interface Props {onUploaded:(url:string,size:number,duration:number)=>void}
export default function HomeVideoUpload({onUploaded}:Props){
 const {t,currentUser}=useApp();const id=useId();const [busy,setBusy]=useState(false);const [info,setInfo]=useState('');
 async function upload(file:File){if(!currentUser)return;if(file.size>10*1024*1024||!file.name.toLowerCase().endsWith('.mp4')){toast.error(t('اختر MP4 بحجم لا يتجاوز 10MB.','Choose an MP4 up to 10MB.'));return;}setBusy(true);
 try{const local=URL.createObjectURL(file);const video=document.createElement('video');video.preload='metadata';video.src=local;const duration=await new Promise<number>(resolve=>{const timer=setTimeout(()=>resolve(0),5000);video.onloadedmetadata=()=>{clearTimeout(timer);resolve(Number.isFinite(video.duration)?video.duration:0);};video.onerror=()=>{clearTimeout(timer);resolve(0);};});video.removeAttribute('src');URL.revokeObjectURL(local);
 const path=`${currentUser.id}/home-video/${crypto.randomUUID()}.mp4`;checked(await supabase.storage.from('brains-files').upload(path,file,{contentType:'video/mp4',upsert:false}));const url=supabase.storage.from('brains-files').getPublicUrl(path).data.publicUrl;
 checked(await supabase.from('cms_files').insert({user_id:currentUser.id,path,name:file.name,mime_type:'video/mp4',url,bucket:'brains-files'}));onUploaded(url,file.size,duration);setInfo(`${(file.size/1048576).toFixed(2)} MB · ${duration?mediaTime(duration):t('المدة غير متاحة','Duration unavailable')}`);toast.success(t('حُفظ الملف؛ احفظ إعدادات الفيديو لتطبيقه.','File stored; save video settings to apply it.'));
 }catch(error){toast.error(error instanceof Error?error.message:t('تعذر رفع الفيديو','Video upload failed'));}finally{setBusy(false);}}
 return <div data-upload-busy={busy}><label htmlFor={id}>{t('رفع MP4 دائم — حتى 10MB','Permanent MP4 upload — up to 10MB')}</label><input id={id} type="file" accept="video/mp4,.mp4" disabled={busy||!currentUser} onChange={e=>{const file=e.target.files?.[0];if(file)void upload(file);e.target.value='';}}/><p role="status">{busy?t('جاري الرفع…','Uploading…'):info}</p></div>;
}
