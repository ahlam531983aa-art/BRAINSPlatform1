import { useSearchParams,Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { fetchRecords } from '@/lib/records';
import { useApp } from '@/contexts/AppContext';
import { RECORDS } from '@/constants/records';
import { CONTENT_LABELS } from '@/constants/cms';
import { useServerRole } from '@/hooks/useServerRole';
import QueryState from '@/components/features/QueryState';
interface Result {id:string;title:string;section:string;path:string}
export default function CmsSearch(){
 const {t}=useApp();const role=useServerRole();const [params,setParams]=useSearchParams();const term=(params.get('q')||'').trim();
 const query=useQuery({queryKey:['cms','admin-search',term,role.data],enabled:term.length>=2&&!!role.data,queryFn:async()=>{
  const rows:Result[]=[];const items=await fetchRecords('cms_items');
  const events=await fetchRecords('events');for(const e of events)if([e.title_ar,e.title_en,e.location].join(' ').toLowerCase().includes(term.toLowerCase()))rows.push({id:String(e.id),title:String(e.title_ar),section:t('الفعاليات','Events'),path:role.data==='content_manager'?`/society/events/${e.id}`:'/admin/events'});
  for(const item of items){if(![item.title_ar,item.title_en,item.description_ar].join(' ').toLowerCase().includes(term.toLowerCase()))continue;const kind=String(item.kind) as keyof typeof CONTENT_LABELS;rows.push({id:String(item.id),title:String(item.title_ar),section:t(CONTENT_LABELS[kind].ar,CONTENT_LABELS[kind].en),path:`/admin/content/${kind}`});}
  for(const [table,config] of Object.entries(RECORDS)){const allowed=config.roles|| (table==='financial_transactions'?['owner']:['owner','content_manager']);if(!allowed.includes(role.data!))continue;const records=await fetchRecords(table);for(const row of records){if(!config.fields.some(f=>String(row[f.key]||'').toLowerCase().includes(term.toLowerCase())))continue;rows.push({id:String(row.id),title:String(row[config.title]),section:t(config.ar,config.en),path:`/admin/records/${table}?q=${encodeURIComponent(String(row[config.title]))}`});}}
  if(role.data==='owner'||role.data==='events_manager'){const registrations=await fetchRecords('event_registrations');for(const r of registrations)if([r.registrant_name,r.registrant_email,r.qr_code].join(' ').toLowerCase().includes(term.toLowerCase()))rows.push({id:String(r.id),title:String(r.registrant_name),section:t('تسجيلات الفعاليات','Event registrations'),path:'/admin/registrations'});}
  if(role.data==='owner'){const members=await fetchRecords('members');for(const m of members)if([m.name_ar,m.email,m.membership_number].join(' ').toLowerCase().includes(term.toLowerCase()))rows.push({id:String(m.id),title:String(m.name_ar),section:t('الأعضاء','Members'),path:'/admin/members'});}
  return rows;
 }});
 return <div><h1>{t('البحث المتقدم في السجلات المصرح بها','Advanced search of authorized records')}</h1><label>{t('الاسم أو العنوان أو المرجع — حرفان على الأقل','Name, title or reference — at least 2 characters')}<input className="form-input" value={params.get('q')||''} onChange={e=>setParams(e.target.value?{q:e.target.value}:{})}/></label>
 {term.length>=2&&<QueryState loading={query.isLoading} error={query.error} empty={!query.data?.length}>{query.data?.map(row=><article className="admin-content-row" key={row.id}><div><h2>{row.title}</h2><p>{row.section}</p></div><Link className="btn-outline" to={row.path}>{t('فتح السجل','Open record')}</Link></article>)}</QueryState>}
 </div>;
}
