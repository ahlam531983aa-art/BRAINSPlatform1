import { QRCodeSVG } from 'qrcode.react';
import { CheckCircle } from 'lucide-react';
import type { DbEvent } from '@/types/cms';
import { useApp } from '@/contexts/AppContext';
interface Props {code:string;waitlist:boolean;event:DbEvent;name:string}
export default function EventReceipt({code,waitlist,event,name}:Props){const {t}=useApp();return <section className="editor-panel receipt"><CheckCircle size={48}/><h2>{t(waitlist?'أكد الخادم إضافتك لقائمة الانتظار':'أكد الخادم تسجيلك',waitlist?'The server confirmed your waitlist entry':'The server confirmed your registration')}</h2><QRCodeSVG value={code} size={160}/><code>{code}</code><h3>{t(event.title_ar,event.title_en||event.title_ar)}</h3><p>{name} · {event.date} · {event.location}</p><p>{t('احتفظ بالرمز للمراجعة وتأكيد الحضور. لم يتم إرسال بريد تلقائي.','Keep this code for attendance and follow-up. No automatic email was sent.')}</p><button className="site-button secondary" onClick={()=>window.print()}>{t('طباعة','Print')}</button></section>;}
