import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { checked,supabase } from '@/lib/api';
import { useApp } from '@/contexts/AppContext';
import { printReport } from '@/lib/reportExport';
import QueryState from '@/components/features/QueryState';
import DigitalDocument from '@/components/features/DigitalDocument';
const TABLES:Record<string,string>={member:'members',certificate:'cms_certificates',invoice:'cms_invoices'};
export default function CmsDocument(){
 const {type='member',id}=useParams();const {t}=useApp();const table=TABLES[type];
 const query=useQuery({queryKey:['cms','document',type,id],enabled:!!table&&!!id,queryFn:async()=>checked(await supabase.from(table).select('*').eq('id',id!).single()) as Record<string,unknown>});
 const assets=useQuery({queryKey:['cms','document-assets'],enabled:type==='certificate',queryFn:async()=>checked(await supabase.from('certificate_assets').select('*').eq('is_active',true)) as Record<string,unknown>[]});
 const payments=useQuery({queryKey:['cms','document-payments',id],enabled:type==='invoice',queryFn:async()=>checked(await supabase.from('cms_payments').select('*').eq('invoice_id',id!)) as Record<string,unknown>[]});
 return <div><div className="editor-heading no-print"><h1>{t('المستند الرقمي','Digital document')}</h1><button className="btn-outline" onClick={printReport}>{t('طباعة / حفظ PDF','Print / save PDF')}</button></div>
 <QueryState loading={query.isLoading||assets.isLoading||payments.isLoading} error={query.error||assets.error||payments.error} empty={!query.data}>{query.data&&<DigitalDocument row={query.data} type={type} assets={assets.data} payments={payments.data}/>}</QueryState></div>;
}
