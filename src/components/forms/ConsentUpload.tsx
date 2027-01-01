import { useId,useState } from 'react';
import { Upload,LockKeyhole } from 'lucide-react';
import { toast } from 'sonner';
import { useApp } from '@/contexts/AppContext';
import { uploadConsent } from '@/lib/consents';
interface Props {onUploaded:(path:string)=>void;path:string}
export default function ConsentUpload({onUploaded,path}:Props){const {currentUser,t}=useApp();const id=useId();const [busy,setBusy]=useState(false);
 async function upload(file?:File){if(!file||!currentUser)return;setBusy(true);try{onUploaded(await uploadConsent(file,currentUser.id));toast.success(t('رُفع مستند الموافقة في التخزين الخاص؛ احفظ الملف لتسجيله','Consent document uploaded privately; save the profile to record it'));}catch(error){toast.error(error instanceof Error?error.message:'تعذر رفع الموافقة');}finally{setBusy(false);}}
 return <div className="upload-control" data-upload-busy={busy}><label htmlFor={id} className="media-upload"><Upload size={18}/>{t(busy?'جاري رفع المستند…':'إرفاق مستند موافقة خاص (اختياري)',busy?'Uploading document…':'Attach private consent document (optional)')}</label><input id={id} className="upload-native" type="file" accept="application/pdf,image/jpeg,image/png,image/webp" disabled={busy||!currentUser} onChange={e=>{const file=e.target.files?.[0];e.target.value='';void upload(file);}}/><p className="muted-copy"><LockKeyhole size={16}/>{t(path?'المستند جاهز للتسجيل؛ لا يُعرض للزوار.':'الحد الأقصى 10MB. لا يدخل المستند في مكتبة الملفات العامة.',path?'Ready to record; never shown to visitors.':'Up to 10MB. Documents are excluded from the public file library.')}</p></div>;
}
