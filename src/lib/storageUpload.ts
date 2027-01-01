import { checked, supabase, storageConnection } from '@/lib/api';
import type { YoungAsset } from '@/types/management';
const MIME:Record<string,string>={jpg:'image/jpeg',jpeg:'image/jpeg',png:'image/png',webp:'image/webp',pdf:'application/pdf',mp4:'video/mp4',webm:'video/webm',docx:'application/vnd.openxmlformats-officedocument.wordprocessingml.document',pptx:'application/vnd.openxmlformats-officedocument.presentationml.presentation',xlsx:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',zip:'application/zip'};
export interface UploadJob {file:File;id:string;bucket:string;path:string;uploaded?:boolean;asset?:YoungAsset}
export function createUploadJob(file:File,uid:string,bucket='brains-portfolio-private'):UploadJob {
 const ext=file.name.split('.').pop()?.toLowerCase()||'';
 if(!MIME[ext])throw new Error('النوع غير مدعوم؛ اختر صورة أو PDF أو Word/Office أو MP4/WebM أو ZIP للمشروعات');
 const limit=bucket==='brains-portfolio-private'?50:10;
 if(!file.size||file.size>limit*1024*1024)throw new Error(`حجم الملف يجب أن يكون بين 1 بايت و${limit}MB`);
 return {file,id:crypto.randomUUID(),bucket,path:`${uid}/${crypto.randomUUID()}.${ext}`};
}
export async function uploadStorageJob(job:UploadJob,onProgress:(value:number)=>void,catalog=true):Promise<YoungAsset>{
 if(job.asset)return job.asset;
 const ext=job.path.split('.').pop()||'';const mime=MIME[ext];
 if(!job.uploaded){
  const {data:{session},error}=await supabase.auth.getSession();if(error||!session)throw new Error('انتهت جلسة الدخول؛ سجل الدخول ثم أعد المحاولة، بيانات النموذج محفوظة');
  const connection=storageConnection();
  await new Promise<void>((resolve,reject)=>{
   const xhr=new XMLHttpRequest();xhr.open('POST',`${connection.url}/storage/v1/object/${job.bucket}/${job.path}`);xhr.timeout=180000;
   xhr.setRequestHeader('Authorization',`Bearer ${session.access_token}`);xhr.setRequestHeader('apikey',connection.key);xhr.setRequestHeader('Content-Type',mime);xhr.setRequestHeader('x-upsert','true');
   xhr.upload.onprogress=e=>{if(e.lengthComputable)onProgress(Math.min(95,Math.round(e.loaded/e.total*95)));};
   xhr.onerror=()=>reject(new Error('انقطع الاتصال؛ الملف محفوظ في قائمة المحاولة. اضغط إعادة المحاولة'));
   xhr.ontimeout=()=>reject(new Error('تجاوز الرفع المهلة؛ تحقق من الاتصال ثم أعد المحاولة'));
   xhr.onload=()=>{if(xhr.status>=200&&xhr.status<300){job.uploaded=true;resolve();}else reject(new Error(`رفض التخزين (${xhr.status}): ${xhr.responseText.slice(0,300)}`));};
   const source=URL.createObjectURL(job.file);void fetch(source).then(response=>response.blob()).then(blob=>{URL.revokeObjectURL(source);xhr.send(blob);},error=>{URL.revokeObjectURL(source);reject(error);});
  });
 }
 const {data}=supabase.storage.from(job.bucket).getPublicUrl(job.path);
 const asset:YoungAsset={label:job.file.name,mime_type:mime,url:data.publicUrl,bucket:job.bucket,path:job.path,sort_order:0};
 if(catalog){const {data:{session}}=await supabase.auth.getSession();if(!session)throw new Error('تم رفع الملف؛ أعد تسجيل الدخول لإكمال تسجيله');checked(await supabase.from('cms_files').upsert({user_id:session.user.id,path:job.path,bucket:job.bucket,name:job.file.name,mime_type:mime,url:asset.url},{onConflict:'path'}).select().single());}
 job.asset=asset;onProgress(100);return asset;
}
