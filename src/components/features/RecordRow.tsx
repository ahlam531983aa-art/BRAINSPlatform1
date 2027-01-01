import { Link } from 'react-router-dom';
import type { RecordConfig } from '@/constants/records';
import { OPTION_LABELS } from '@/constants/records';
import { useApp } from '@/contexts/AppContext';
import RelatedRecordLabel from '@/components/features/RelatedRecordLabel';
import RecordDocumentLink from '@/components/features/RecordDocumentLink';
import FilePreviewButton from '@/components/features/FilePreviewButton';
interface Props {row:Record<string,unknown>;config:RecordConfig;table:string;onEdit:()=>void;onDelete:()=>void;busy:boolean;payments?:Record<string,unknown>[]}
export default function RecordRow({row,config,table,onEdit,onDelete,busy,payments=[]}:Props){
 const {t}=useApp();const state=String(row.publication_status||row.status||'');
 const paid=payments.filter(p=>p.invoice_id===row.id).reduce((sum,p)=>sum+Number(p.amount),0);
 return <article className="admin-content-row"><div><h2>{String(row[config.title]||'')}</h2>
 {config.fields.filter(f=>f.relation).map(f=><RelatedRecordLabel key={f.key} field={f} value={row[f.key]}/>)}
 <p>{OPTION_LABELS[state]?t(...OPTION_LABELS[state]):''}{row.amount!=null?` · ${Number(row.amount).toLocaleString()} ${t('د.ب','BHD')}`:''}</p>
 {table==='cms_invoices'&&<p>{t('المستلم: ','Received: ')}{paid.toLocaleString()} · {t('المتبقي: ','Remaining: ')}{(Number(row.amount)-paid).toLocaleString()} BHD</p>}
 {Boolean(row.recipient_name)&&<p>{String(row.recipient_name)}</p>}{Boolean(row.new_expiry)&&<p>{t('انتهاء العضوية','Membership expiry')}: {String(row.new_expiry)}</p>}
 </div><div className="row-actions">
 {config.fields.filter(f=>f.type==='url'&&(f.key==='file_url'||f.key==='agreement_url')).map(f=>table==='researchers'?<FilePreviewButton key={f.key} url={String(row[f.key]||'')} title={String(row[config.title]||'البحث')} mime="application/pdf"/>:<RecordDocumentLink key={f.key} url={String(row[f.key]||'')} label={t(f.ar,f.en)}/>)}
 {table==='cms_invoices'&&<Link className="btn-outline" to={`/admin/document/invoice/${row.id}`}>{t('عرض الفاتورة وPDF','View invoice & PDF')}</Link>}
 {table==='cms_certificates'&&<Link className="btn-outline" to={`/admin/document/certificate/${row.id}`}>{t('الشهادة وQR','Certificate & QR')}</Link>}
 {!config.appendOnly&&<><button className="btn-outline" onClick={onEdit}>{t('تعديل','Edit')}</button><button className="btn-danger" disabled={busy} onClick={onDelete}>{t('حذف','Delete')}</button></>}
 </div></article>;
}
