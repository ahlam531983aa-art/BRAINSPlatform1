import { checked, supabase } from '@/lib/api';
export async function uploadMedia(file:File,uid:string,privateFile=false) {
  const bucket=privateFile?'brains-private-files':file.type==='application/pdf'?'brains-reading-files':'brains-files';
  if(file.size>10*1024*1024) throw new Error('الحد الأقصى للملف 10MB');
  if(!['image/jpeg','image/png','image/webp','application/pdf','video/mp4'].includes(file.type)) throw new Error('الأنواع المدعومة: JPEG، PNG، WebP، PDF، MP4');
  const extension=file.type==='application/pdf'?'pdf':file.type==='video/mp4'?'mp4':file.type.split('/')[1];
  const path=`cms/${uid}/${crypto.randomUUID()}.${extension}`;
  const objectUrl=URL.createObjectURL(file);const blob=await fetch(objectUrl).then(response=>response.blob());URL.revokeObjectURL(objectUrl);
  checked(await supabase.storage.from(bucket).upload(path,blob,{contentType:file.type,upsert:false}));
  const {data}=supabase.storage.from(bucket).getPublicUrl(path);
  checked(await supabase.from('cms_files').insert({user_id:uid,path,bucket,name:file.name,mime_type:file.type,url:data.publicUrl}).select().single());
  return data.publicUrl;
}
