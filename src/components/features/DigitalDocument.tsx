import { QRCodeSVG } from 'qrcode.react';
import { useApp } from '@/contexts/AppContext';
import { useSiteSettings } from '@/hooks/useCms';
import { safeUrl } from '@/lib/api';
import logo from '@/assets/brains-logo.jpeg';
interface Props {row:Record<string,unknown>;type:string;assets?:Record<string,unknown>[];payments?:Record<string,unknown>[]}
export default function DigitalDocument({row,type,assets=[],payments=[]}:Props){
 const {t,language}=useApp();const {data}=useSiteSettings();const link=new URL(`/verify/${type}/${row.verification_token}`,/^https?:\/\//.test(String(data?.site_url||''))?String(data?.site_url):window.location.origin).href;
 const expiry=String(row.membership_expiry||row.expiry_date||'');
 const valid=type==='member'?row.status==='active'&&!!expiry&&expiry>=`${new Date().getFullYear()}-${String(new Date().getMonth()+1).padStart(2,'0')}-${String(new Date().getDate()).padStart(2,'0')}`:row.status==='issued';
 const paid=payments.filter(p=>p.invoice_id===row.id).reduce((sum,p)=>sum+Number(p.amount),0);
 return <article className="document-card"><img src={safeUrl(String(data?.logo_url||''))||logo} alt="BRAINS" className="w-20 h-20 object-contain mx-auto mb-4"/>
 <h2>{type==='member'?t('بطاقة العضوية الرقمية','Digital membership card'):type==='invoice'?t('فاتورة رسوم','Fee invoice'):String(row.title_ar)}</h2>
 <h3 className="text-xl font-semibold my-4">{String(language==='ar'?row.name_ar||row.recipient_name||row.billed_to||'':row.name_en||row.name_ar||row.recipient_name||row.billed_to||'')}</h3>
 {type==='invoice'?<><p>{String(row.invoice_number)}</p><p className="long-copy">{String(row.description)}</p><p>{t('المبلغ','Amount')}: {Number(row.amount).toLocaleString()} BHD</p><p>{t('المستلم / المتبقي','Received / remaining')}: {paid.toLocaleString()} / {(Number(row.amount)-paid).toLocaleString()} BHD</p><p>{t('الاستحقاق','Due')}: {String(row.due_date||'—')}</p></>:<>
 <p>{type==='member'?String(row.membership_number||t('لم يحدد رقم بعد','Number not assigned')):String(row.issued_date)}</p>
 {type==='member'&&<><p>{t('حالة العضوية','Membership status')}: {row.status==='active'?t('مقبول','Accepted'):t('غير فعال','Inactive')}</p><p>{t('نوع العضوية','Membership type')}: {(()=>{const option=data?.membership_types?.find(o=>o.value===row.membership_type);return option?t(option.ar,option.en):String(row.membership_type||'—');})()}</p><p>{t('تاريخ الانتهاء','Expiry date')}: {expiry||t('لم يحدد','Not set')}</p><p>{t('حالة الاشتراك','Subscription status')}: {valid?t('ساري','Current'):expiry?t('منتهي','Expired'):t('بانتظار تحديد الانتهاء','Awaiting expiry date')}</p></>}
 <p>{valid?t('ساري — التحقق النهائي على الخادم','Valid — final verification on server'):t('غير ساري / مسودة / يلزم تاريخ انتهاء','Not valid / draft / missing expiry')}</p>
 {row.verification_token?<><div className="document-qr w-fit"><QRCodeSVG value={link} size={160}/></div><a className="site-link" href={link} target="_blank" rel="noreferrer">{t('فتح رابط التحقق','Open verification link')}</a></>:<p className="site-notice">{t('رمز التحقق لم يصدر بعد؛ راجع الإدارة.','Verification token not issued yet; contact administration.')}</p>}
 {type==='certificate'&&<div className="flex justify-center gap-8 flex-wrap mt-6">{assets.filter(a=>a.asset_type!=='logo'&&a.is_active).map(a=><div key={String(a.id)}><img className="h-16 max-w-32 object-contain" src={safeUrl(String(a.url))} alt={String(a.name)}/><p>{String(a.name)}</p></div>)}</div>}
 </>}
 </article>;
}
