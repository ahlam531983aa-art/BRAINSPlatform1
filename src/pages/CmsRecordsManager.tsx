import { useState,useEffect } from 'react';
import { useParams,useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { checked,supabase } from '@/lib/api';
import { fetchRecords } from '@/lib/records';
import { useApp } from '@/contexts/AppContext';
import { useCmsMutation } from '@/hooks/useCms';
import { RECORDS } from '@/constants/records';
import { exportExcel,printReport } from '@/lib/reportExport';
import RecordForm from '@/components/forms/RecordForm';
import RecordRow from '@/components/features/PermissionRecordRow';
import { useResourceAccess } from '@/hooks/useResourceAccess';
import QueryState from '@/components/features/QueryState';
import NotFound from '@/pages/NotFound';
import { confirmSite } from '@/lib/confirm';
export default function CmsRecordsManager(){
 const {resource='courses'}=useParams();const [params,setParams]=useSearchParams();const {t}=useApp();
 const config=RECORDS[resource];const access=useResourceAccess(resource);const [edit,setEdit]=useState<Record<string,unknown>|null>(null);
 useEffect(()=>setEdit(null),[resource]);
 const query=useQuery({queryKey:['cms','records',resource],enabled:!!config,queryFn:()=>fetchRecords(resource),refetchInterval:30000});
 const payments=useQuery({queryKey:['cms','invoice-payments'],enabled:resource==='cms_invoices',queryFn:()=>fetchRecords('cms_payments'),refetchInterval:30000});
 const remove=useCmsMutation(async(id:string)=>checked(await supabase.from(resource).delete().eq('id',id).select().single()));
 if(!config)return <NotFound/>;const term=params.get('q')||'';
 const filtered=(query.data||[]).filter(row=>config.fields.some(f=>String(row[f.key]??'').toLowerCase().includes(term.toLowerCase())));
 const exportRows=filtered.map(row=>Object.fromEntries(config.fields.filter(f=>!f.relation).map(f=>[t(f.ar,f.en),row[f.key]])));
 return <div key={resource}><div className="editor-heading"><h1>{t(config.ar,config.en)}</h1><div className="row-actions no-print">
 <button className="btn-outline" disabled={!filtered.length} onClick={()=>void exportExcel(`BRAINS-${resource}`,exportRows)}>{t('Excel','Excel')}</button><button className="btn-outline" onClick={printReport}>{t('طباعة / PDF','Print / PDF')}</button>
 {access.can('insert')&&<button className="btn-primary" onClick={()=>setEdit({})}>{t('إضافة سجل','Add record')}</button>}</div></div>
 {config.noticeAr&&<p className="site-notice">{t(config.noticeAr,config.noticeEn||config.noticeAr)}</p>}
 <label className="no-print">{t('البحث في السجلات','Search records')}<input className="form-input" value={term} onChange={e=>setParams(e.target.value?{q:e.target.value}:{})}/></label>
 {edit&&<RecordForm key={`${resource}-${edit.id||'new'}`} table={resource} config={config} initial={edit} onClose={()=>setEdit(null)}/>}
 <QueryState loading={query.isLoading||payments.isLoading} error={query.error||payments.error} empty={!filtered.length}>
 {filtered.map(row=><RecordRow key={String(row.id)} row={row} table={resource} config={config} busy={remove.isPending} payments={payments.data} onEdit={()=>setEdit(row)} onDelete={()=>{confirmSite(t('حذف هذا السجل نهائيًا؟ سيُسجل في التدقيق.','Permanently delete this record? The action is audited.'),()=>remove.mutate(String(row.id)));}}/>)}</QueryState>
 </div>;
}
