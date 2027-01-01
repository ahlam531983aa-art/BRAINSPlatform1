import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { corsHeaders,json } from '../_shared/cors.ts';
import { serviceClient,authorizeUser } from '../_shared/ownerAuth.ts';
serve(async req=>{
 if(req.method==='OPTIONS')return new Response('ok',{headers:corsHeaders});
 if(req.method!=='POST')return json({error:'POST required'},405);
 try{
  const body=await req.json();if(typeof body.url!=='string'||body.url.length>2048)return json({error:'رابط الملف غير صالح'},400);
  const parsed=new URL(body.url);const admin=serviceClient();let accessClient=admin;
  if(req.headers.get('Authorization')){try{accessClient=(await authorizeUser(req)).client;}catch{/* Public files still require an explicit server publication check. */}}
  const access=await accessClient.rpc('brains_reader_access',{file_url:body.url,share_token:body.shareToken||null});
  if(access.error)return json({error:'تعذر التحقق من صلاحية القراءة'},500);
  let allowed=!!access.data;if(!allowed){const cover=await admin.rpc('brains_public_image_readable',{asset:body.url});if(cover.error)return json({error:'تعذر التحقق من الصورة'},500);allowed=!!cover.data;}
  if(!allowed)return json({error:'الملف غير منشور أو لا تملك صلاحية قراءته'},403);
  const match=parsed.pathname.match(/^\/storage\/v1\/object\/(?:public|sign|authenticated)\/(brains-files|brains-reading-files|brains-private-files|brains-portfolio-private|brains-challenge-files)\/(.+)$/);
  if(parsed.protocol!=='https:'||!match||!parsed.hostname.endsWith('.backend.onspace.ai'))return json({error:'الملف يحتاج رفعًا في التخزين الدائم'},400);
  const path=decodeURIComponent(match[2]);if(path.split('/').includes('..'))return json({error:'مسار غير صالح'},400);
  const own=parsed.origin===new URL(Deno.env.get('SUPABASE_URL')||'').origin;
  if(!own&&match[1]!=='brains-files')return json({error:'ملف خاص من نسخة سابقة؛ أعد رفعه في تخزين هذه النسخة دون حذف الأصل'},404);
  if(body.signed===true&&own){const signed=await admin.storage.from(match[1]).createSignedUrl(path,120);if(signed.error)return json({error:'تعذر إنشاء رابط مؤقت'},404);return json({url:signed.data.signedUrl,expires_in:120});}
  let blob:Blob;
  if(own){const file=await admin.storage.from(match[1]).download(path);if(file.error||!file.data)return json({error:'الملف غير موجود؛ أعد رفعه أو راجع مساره'},404);blob=file.data;}
  else{const response=await fetch(`${parsed.origin}/storage/v1/object/public/${match[1]}/${encodeURI(path)}`,{redirect:'error'});if(!response.ok)return json({error:'الملف العام القديم غير متاح؛ أعد رفعه'},404);blob=await response.blob();}
  if(blob.size>50*1024*1024)return json({error:'حجم المعاينة يتجاوز 50MB'},413);
  // Octet-stream intentionally keeps Supabase Functions.invoke in binary Blob mode.
  return new Response(blob,{headers:{...corsHeaders,'Content-Type':'application/octet-stream','X-File-Mime':blob.type||'application/octet-stream','Cache-Control':'no-store, private','Content-Disposition':'inline','X-Content-Type-Options':'nosniff'}});
 }catch(error){console.error('Reader request failed',error instanceof Error?error.message:'Invalid request');return json({error:'تعذر قراءة الملف؛ راجع الرابط وصلاحية النشر'},400);}
});
