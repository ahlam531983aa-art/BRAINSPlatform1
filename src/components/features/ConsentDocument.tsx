import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';
import { LockKeyhole } from 'lucide-react';
import { consentDocumentUrl } from '@/lib/consents';
import FilePreviewButton from '@/components/features/FilePreviewButton';
interface Props {path:string}
export default function ConsentDocument({path}:Props){const open=useMutation({mutationFn:()=>consentDocumentUrl(path),onError:(e:Error)=>toast.error(e.message)});return <div className="row-actions"><button type="button" className="btn-outline" disabled={open.isPending} onClick={()=>open.mutate()}><LockKeyhole size={16}/>{open.isPending?'جاري التحقق…':'فتح مستند الموافقة الخاص'}</button>{open.data&&<FilePreviewButton url={open.data} title="مستند موافقة ولي الأمر — خاص بالمالك" mime={path.endsWith('.pdf')?'application/pdf':'image/*'} publicCheck={false}/>}</div>;}
