import { useQuery } from '@tanstack/react-query';
import { useSearchParams } from 'react-router-dom';
import { fetchRecords } from '@/lib/records';
import { exportExcel,printReport } from '@/lib/reportExport';
import { useApp } from '@/contexts/AppContext';
import { RECORDS,OPTION_LABELS } from '@/constants/records';
import QueryState from '@/components/features/QueryState';
import OwnerMetrics from '@/components/features/OwnerMetrics';
const SOURCES=[['members','العضويات','Memberships'],['events','الفعاليات','Events'],['event_registrations','الحضور والتسجيلات','Attendance & registrations'],['financial_transactions','الدفتر المالي','Financial ledger'],['cms_payments','سندات القبض','Receipts'],['cms_volunteer_hours','ساعات التطوع','Volunteer hours'],['cms_tasks','المهام','Tasks']];
const LABELS:Record<string,[string,string]>={name_ar:['الاسم','Name'],email:['البريد','Email'],status:['الحالة','Status'],membership_number:['رقم العضوية','Membership number'],membership_type:['النوع','Type'],expiry_date:['الانتهاء','Expiry'],title_ar:['العنوان','Title'],date:['التاريخ','Date'],location:['المكان','Location'],registrant_name:['المشارك','Participant'],registrant_email:['البريد','Email'],attended:['حضر','Attended'],amount:['المبلغ','Amount'],reference:['المرجع','Reference']};
export default function CmsReports(){
 const {t}=useApp();const [params,setParams]=useSearchParams();
 const source=SOURCES.some(s=>s[0]===params.get('source'))?params.get('source')!:'members';
 const from=params.get('from')||'';const until=params.get('until')||'';
 const query=useQuery({queryKey:['cms','report',source],queryFn:()=>fetchRecords(source),refetchInterval:30000});
 const relations=RECORDS[source]?.fields.filter(f=>f.relation)||[];
 const related=useQuery({queryKey:['cms','report-relations',source],enabled:relations.length>0,queryFn:async()=>{
  const lookup:Record<string,Record<string,unknown>[]>={};
  for(const field of relations)lookup[field.key]=await fetchRecords(field.relation!.table);
  return lookup;
 }});
 const rows=(query.data||[]).filter(row=>{const date=String(row.date||row.registration_date||row.created_at||'').slice(0,10);return (!from||date>=from)&&(!until||date<=until);});
 const fields=RECORDS[source]?.fields.map(f=>[f.key,t(f.ar,f.en)])||Object.entries(LABELS).filter(([key])=>rows.some(r=>key in r)).map(([key,label])=>[key,t(...label)]);
 const display=(key:string,value:unknown):unknown=>{
  const field=relations.find(f=>f.key===key);
  if(field)return related.data?.[key]?.find(r=>r.id===value)?.[field.relation!.label]||t('غير محدد','Not specified');
  if(typeof value==='boolean')return t(value?'نعم':'لا',value?'Yes':'No');
  if(key==='status'||key==='transaction_type'||key==='method'){const label=OPTION_LABELS[String(value)];if(label)return t(...label);}
  return value;
 };
 const exported=rows.map(row=>Object.fromEntries(fields.map(([key,label])=>[label,display(key,row[key])])));
 const set=(key:string,value:string)=>setParams(p=>{if(value)p.set(key,value);else p.delete(key);return p;});
 return <div><h1>{t('التقارير والإحصائيات الفعلية','Reports & actual statistics')}</h1><OwnerMetrics/>
 <div className="collection-filters no-print"><label>{t('نوع التقرير','Report type')}<select value={source} onChange={e=>set('source',e.target.value)}>{SOURCES.map(([key,ar,en])=><option key={key} value={key}>{t(ar,en)}</option>)}</select></label><label>{t('من تاريخ','From date')}<input type="date" value={from} onChange={e=>set('from',e.target.value)}/></label><label>{t('حتى تاريخ','Until date')}<input type="date" value={until} onChange={e=>set('until',e.target.value)}/></label></div>
 <div className="row-actions no-print"><button className="btn-outline" disabled={!rows.length||related.isLoading} onClick={()=>void exportExcel('BRAINS-report',exported)}>{t('تنزيل Excel','Download Excel')}</button><button className="btn-outline" onClick={printReport}>{t('طباعة / حفظ PDF','Print / save PDF')}</button></div>
 <QueryState loading={query.isLoading||related.isLoading} error={query.error||related.error} empty={!rows.length}><p className="my-4">{rows.length} {t('سجل ضمن الفترة','records within the period')}</p><div className="table-scroll"><table className="data-table"><thead><tr>{fields.map(([key,label])=><th key={key}>{label}</th>)}</tr></thead><tbody>{exported.map((row,index)=><tr key={index}>{fields.map(([key,label])=><td key={key}>{String(row[label]??'—')}</td>)}</tr>)}</tbody></table></div></QueryState>
 </div>;
}
