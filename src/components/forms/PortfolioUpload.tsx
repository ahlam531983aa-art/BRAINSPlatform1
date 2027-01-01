import { useId } from 'react';
import { Upload,AlertCircle,CheckCircle2 } from 'lucide-react';
import { useApp } from '@/contexts/AppContext';
import { PORTFOLIO_ACCEPT } from '@/lib/youngMedia';
import { useUploadQueue } from '@/hooks/useUploadQueue';
import type { YoungAsset } from '@/types/management';
interface Props {onUploaded:(assets:YoungAsset[])=>void;accept?:string;multiple?:boolean;label?:string;bucket?:string;catalog?:boolean}
export default function PortfolioUpload({onUploaded,accept=PORTFOLIO_ACCEPT,multiple=true,label,bucket='brains-portfolio-private',catalog=true}:Props){
 const {currentUser,t}=useApp();const id=useId();const queue=useUploadQueue(currentUser?.id,bucket,onUploaded,catalog);
 return <div className="upload-control" data-upload-busy={queue.busy}>
 <label htmlFor={id} className="media-upload"><Upload size={18}/>{label||t('رفع مرفقات — حتى 50MB لكل ملف','Upload attachments — up to 50MB each')}</label>
 <input id={id} className="upload-native" type="file" accept={accept} multiple={multiple} disabled={queue.busy||!currentUser} onChange={e=>{queue.add(e.target.files);e.target.value='';}}/>
 <span className="muted-copy">{t('تُحفظ المرفقات في تخزين خاص؛ احفظ النموذج بعد الرفع. الفشل لا يمس بيانات النموذج أو الملفات الناجحة.','Private storage; save the form after upload. Failed files do not affect your form or successful files.')}</span>
 {queue.items.map(row=><div className="upload-job" key={row.job.id}><strong>{row.job.file.name}</strong><progress max={100} value={row.progress} aria-label={row.job.file.name}/><span aria-live="polite">{row.progress}% {row.status==='done'?<CheckCircle2 size={18}/>:null}</span>{row.status==='failed'&&<><p className="field-error" role="alert"><AlertCircle size={18}/>{row.error}</p><button type="button" className="btn-outline" disabled={queue.busy} onClick={()=>queue.retry(row.job.id)}>{t('إعادة محاولة هذا الملف','Retry this file')}</button></>}</div>)}
 </div>;
}
