import { lazy,Suspense,useState,useEffect } from 'react';
import { Maximize2,X,AlertCircle } from 'lucide-react';
import { useReadingFile } from '@/hooks/useReadingFile';
import QueryState from '@/components/features/QueryState';
import { useApp } from '@/contexts/AppContext';
import ReaderDialog from '@/components/features/ReaderDialog';
const PdfReader=lazy(()=>import('@/components/features/PdfReader'));
const OfficePreview=lazy(()=>import('@/components/features/OfficePreview'));
interface Props {url:string;title:string;mime?:string;publicCheck?:boolean;shareToken?:string;onReady?:()=>void}
export default function ReadOnlyFile({url,title,mime='',publicCheck=true,shareToken,onReady}:Props){
 const {t}=useApp();const [large,setLarge]=useState(false);
 const query=useReadingFile(url,publicCheck||/\/brains-(reading-files|private-files|portfolio-private|challenge-files)\//.test(url),shareToken);
 useEffect(()=>{if(query.url)onReady?.();},[query.url,onReady]);
 const path=url.split('?')[0];const fileMime=query.mimeType||mime;
 const pdf=fileMime.includes('pdf')||/\.pdf$/i.test(path);const office=/\.(docx|pptx|xlsx)$/i.test(path)||fileMime.includes('openxml');const video=fileMime.startsWith('video')||/\.(mp4|webm)$/i.test(path);const zip=/\.zip$/i.test(path);
 if(query.error)return <div className="site-error" role="alert"><AlertCircle size={18}/><p>{query.error.message}</p><button className="btn-outline" onClick={query.retry}>{t('إعادة المحاولة','Retry')}</button></div>;
 return <QueryState loading={query.loading}>{query.url&&<Suspense fallback={<QueryState loading/>}>{pdf?<PdfReader url={query.url} title={title}/>:office?<OfficePreview url={query.url} title={title}/>:video?<video className="detail-video no-print" src={query.url} controls controlsList="nodownload noremoteplayback" disablePictureInPicture onContextMenu={e=>e.preventDefault()} preload="metadata"/>:zip?<p className="site-notice">{t('حُفظت حزمة المشروع للإدارة. أضف رابط لعبة HTTPS أو PDF لعرض المشروع دون تنزيل الحزمة.','Project package is stored for administration. Add an HTTPS game link or PDF to display it without downloading the package.')}</p>:<div className="image-preview"><img src={query.url} alt={title} loading="lazy"/><button className="btn-outline" onClick={()=>setLarge(true)}><Maximize2 size={18}/>{t('فتح وتكبير','Open & enlarge')}</button>{large&&<ReaderDialog title={title} onClose={()=>setLarge(false)}><img src={query.url} alt={title}/></ReaderDialog>}</div>}</Suspense>}</QueryState>;
}
