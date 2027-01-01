import { useQuery } from '@tanstack/react-query';
import { checked,supabase,safeUrl } from '@/lib/api';
import { useCmsMutation } from '@/hooks/useCms';
import { useApp } from '@/contexts/AppContext';
import MediaUpload from '@/components/forms/MediaUpload';
import RecordDocumentLink from '@/components/features/RecordDocumentLink';
import QueryState from '@/components/features/QueryState';
import PortfolioUpload from '@/components/forms/PortfolioUpload';
import FilePreviewButton from '@/components/features/FilePreviewButton';
interface FileRow {id:string;path:string;name:string;url:string;alt:string;mime_type:string;bucket:string}
import { confirmSite } from '@/lib/confirm';
export default function CmsFiles(){
 const {t}=useApp();const query=useQuery({queryKey:['cms','files'],queryFn:async()=>checked(await supabase.from('cms_files').select('*').order('created_at',{ascending:false})) as FileRow[]});
 const update=useCmsMutation(async(input:{id:string;alt:string})=>checked(await supabase.from('cms_files').update({alt:input.alt}).eq('id',input.id).select().single()));
 const remove=useCmsMutation(async(file:FileRow)=>{
  const referenced=checked(await supabase.rpc('cms_file_is_referenced',{file_url:file.url}));
  const portfolioUse=checked(await supabase.rpc('brains_asset_in_use',{asset_url:file.url}));
  if(referenced||portfolioUse)throw new Error(t('الملف مرتبط بمحتوى؛ استبدل رابطه أولًا.','The file is referenced by content; replace its link first.'));
  const removed=checked(await supabase.storage.from(file.bucket||'brains-files').remove([file.path]));
  if(!removed?.length)throw new Error(t('الخادم لم يؤكد الحذف من التخزين.','The server did not confirm storage deletion.'));
  return checked(await supabase.from('cms_files').delete().eq('id',file.id).select().single());
 });
 return <div><h1>{t('مكتبة الملفات الدائمة','Permanent file library')}</h1><p>{t('رفع الصور العامة من هنا. الوثائق الخاصة تُرفع من نموذج الترشيح أو الشراكة إلى الحاوية الخاصة. لا ترفع وثائق الهوية في الحاوية العامة.','Upload public media here. Private documents are uploaded through nomination or partnership forms to the private bucket. Never upload identity documents to the public bucket.')}</p>
 <PortfolioUpload onUploaded={()=>void query.refetch()}/>
 <QueryState loading={query.isLoading} error={query.error} empty={!query.data?.length}>{query.data?.map(file=><article className="admin-content-row" key={file.id}><div>
 {file.mime_type.startsWith('image/')&&file.bucket!=='brains-private-files'&&<img className="file-thumbnail" src={safeUrl(file.url)} alt={file.alt||file.name} loading="lazy"/>}
 <h2>{file.name}</h2><p>{file.bucket==='brains-private-files'?t('ملف خاص — رابط مؤقت مصرح','Private file — authorized temporary link'):t('ملف عام','Public file')}</p>{file.bucket==='brains-reading-files'?<FilePreviewButton url={file.url} title={file.name} mime={file.mime_type}/>:<RecordDocumentLink url={file.url} label={t('معاينة الملف','Preview file')}/>}
 <label>{t('النص البديل — يحفظ عند مغادرة الحقل','Alt text — saved on blur')}<input defaultValue={file.alt} onBlur={e=>{if(e.target.value!==file.alt)update.mutate({id:file.id,alt:e.target.value});}}/></label>
 </div><button className="btn-danger" disabled={remove.isPending} onClick={()=>{confirmSite(t('حذف الملف والسجل نهائيًا؟','Permanently delete the file and record?'),()=>remove.mutate(file));}}>{t('حذف','Delete')}</button></article>)}</QueryState></div>;
}
