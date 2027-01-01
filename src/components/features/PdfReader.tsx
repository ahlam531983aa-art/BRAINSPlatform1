import { useEffect,useRef,useState } from 'react';
import { getDocument,PDFWorker,type PDFDocumentProxy } from 'pdfjs-dist';
import InlinePdfWorker from 'pdfjs-dist/build/pdf.worker.min.mjs?worker&inline';
import { ChevronLeft,ChevronRight,ZoomIn,ZoomOut,BookOpen,AlertCircle } from 'lucide-react';
import { useApp } from '@/contexts/AppContext';
interface Props {url:string;title:string}
export default function PdfReader({url,title}:Props){
 const {t}=useApp();const canvas=useRef<HTMLCanvasElement>(null);const container=useRef<HTMLDivElement>(null);
 const [doc,setDoc]=useState<PDFDocumentProxy|null>(null);const [page,setPage]=useState(1);const [zoom,setZoom]=useState(1);const [width,setWidth]=useState(680);const [error,setError]=useState('');const [busy,setBusy]=useState(true);const [attempt,setAttempt]=useState(0);
 useEffect(()=>{
  let alive=true;setDoc(null);setError('');setBusy(true);setPage(1);
  // A dedicated inline Vite worker per reader: no external hashed asset, no shared-worker teardown race.
  const port=new InlinePdfWorker();const worker=new PDFWorker({port});const task=getDocument({url,worker,isEvalSupported:false,useSystemFonts:true});
  void task.promise.then(pdf=>{if(alive)setDoc(pdf);},e=>{if(alive){setError(e instanceof Error?e.message:'تعذر فتح PDF');setBusy(false);}});
  return()=>{alive=false;void task.destroy().finally(()=>{worker.destroy();port.terminate();});};
 },[url,attempt]);
 useEffect(()=>{const observer=new ResizeObserver(entries=>setWidth(Math.max(240,entries[0].contentRect.width-32)));if(container.current)observer.observe(container.current);return()=>observer.disconnect();},[]);
 useEffect(()=>{
  if(!doc||!canvas.current)return;let cancelled=false;let render:ReturnType<Awaited<ReturnType<PDFDocumentProxy['getPage']>>['render']>|undefined;setBusy(true);setError('');
  void doc.getPage(page).then(p=>{if(cancelled||!canvas.current)return;const base=p.getViewport({scale:1});const viewport=p.getViewport({scale:Math.min(width,960)/base.width*zoom});const context=canvas.current.getContext('2d');if(!context)return;
   canvas.current.height=viewport.height;canvas.current.width=viewport.width;render=p.render({canvasContext:context,viewport,canvas:canvas.current});
   void render.promise.then(()=>{if(!cancelled)setBusy(false);},e=>{if(!cancelled&&e.name!=='RenderingCancelledException'){setError(e.message);setBusy(false);}});
  },e=>{if(!cancelled){setError(e instanceof Error?e.message:'تعذر عرض صفحة PDF');setBusy(false);}});
  return()=>{cancelled=true;render?.cancel();};
 },[doc,page,width,zoom]);
 return <section className="reader-shell no-print" ref={container} onContextMenu={e=>e.preventDefault()} aria-label={title}><div className="reader-toolbar"><BookOpen size={20}/><strong>{title}</strong><div className="row-actions"><button className="btn-outline icon-button" disabled={!doc||page<=1} onClick={()=>setPage(v=>v-1)} aria-label={t('الصفحة السابقة','Previous page')}><ChevronRight size={18}/></button><span>{page} / {doc?.numPages||'—'} · {Math.round(zoom*100)}%</span><button className="btn-outline icon-button" disabled={!doc||page>=doc.numPages} onClick={()=>setPage(v=>v+1)} aria-label={t('الصفحة التالية','Next page')}><ChevronLeft size={18}/></button><button className="btn-outline icon-button" disabled={!doc||zoom<=.6} onClick={()=>setZoom(v=>Math.max(.6,v-.2))} aria-label={t('تصغير','Zoom out')}><ZoomOut size={18}/></button><button className="btn-outline icon-button" disabled={!doc||zoom>=3} onClick={()=>setZoom(v=>Math.min(3,v+.2))} aria-label={t('تكبير','Zoom in')}><ZoomIn size={18}/></button></div></div>{error?<div className="site-error" role="alert"><AlertCircle size={18}/><p>{t('تعذر عرض PDF: ','Unable to render PDF: ')}{error}</p><button className="btn-outline" onClick={()=>setAttempt(v=>v+1)}>{t('إعادة المحاولة','Retry')}</button></div>:<div className="reader-canvas">{busy&&<p role="status">{t('جاري عرض الصفحة…','Rendering page…')}</p>}<canvas ref={canvas} aria-label={`${title} — ${t('صفحة','page')} ${page}`}/></div>}<p className="reader-note">{t('عرض داخلي دون تنزيل أو طباعة. الوصول يتحقق منه الخادم؛ لا يمكن منع تصوير أو نسخ المحتوى المعروض بصورة مطلقة.','Internal viewing without download or print. Access is checked by the server; displayed content can still be captured or copied.')}</p></section>;
}
