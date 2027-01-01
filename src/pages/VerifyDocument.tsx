import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ShieldCheck,ShieldX } from 'lucide-react';
import { checked,supabase } from '@/lib/api';
import { useApp } from '@/contexts/AppContext';
import QueryState from '@/components/features/QueryState';
interface Result {found:boolean;valid:boolean;name?:string;number?:string;expiry?:string;title?:string;issued_date?:string}
export default function VerifyDocument(){
 const {type,token}=useParams();const {t}=useApp();const validToken=!!token&&/^[0-9a-f]{8}-[0-9a-f-]{27}$/i.test(token)&&['member','certificate'].includes(type||'');
 const query=useQuery({queryKey:['verify',type,token],enabled:validToken,queryFn:async()=>checked(await supabase.rpc('cms_verify_document',{token,document_type:type})) as Result,staleTime:0,refetchInterval:30000});
 return <main className="brains-site site-container collection-page"><h1>{t('التحقق الرسمي من المستند','Official document verification')}</h1>
 {!validToken?<p className="site-error">{t('رابط التحقق غير صالح','Invalid verification link')}</p>:<QueryState loading={query.isLoading} error={query.error}><section className="document-card">
 {query.data?.valid?<ShieldCheck size={56} className="mx-auto text-primary"/>:<ShieldX size={56} className="mx-auto text-destructive"/>}
 <h2>{query.data?.valid?t('المستند ساري على الخادم','Document is valid on the server'):t('المستند غير ساري أو غير موجود','Document is not valid or was not found')}</h2>
 {query.data?.found&&<><h3>{query.data.name}</h3><p>{query.data.title||query.data.number}</p><p>{query.data.expiry||query.data.issued_date}</p></>}
 <p>{t('الحالة تُقرأ مباشرة من قاعدة بيانات BRAINS، وليست تأكيدًا من صورة البطاقة.','Status is read directly from the BRAINS database, not inferred from an image of the card.')}</p>
 </section></QueryState>}</main>;
}
