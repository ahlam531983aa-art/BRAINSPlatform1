import { checked,supabase } from '@/lib/api';
export async function getMediaLink(url:string,bucket?:string,path?:string):Promise<string>{
 const marker='/storage/v1/object/public/brains-private-files/';
 const match=url.match(/\/storage\/v1\/object\/(?:public|sign|authenticated)\/(brains-private-files|brains-reading-files|brains-portfolio-private|brains-challenge-files)\/(.+?)(?:\?.*)?$/);
 if(bucket&&bucket!=='brains-files'||match){
  const objectPath=path||decodeURIComponent(match?.[2]||'');
  if(!objectPath)throw new Error('مسار الملف الخاص غير صالح');
  const data=checked(await supabase.storage.from(bucket||match?.[1]||'brains-private-files').createSignedUrl(objectPath,300));
  if(!data?.signedUrl)throw new Error('لم يؤكد الخادم إنشاء رابط الملف');
  return data.signedUrl;
 }
 return url;
}
