import { useState } from 'react';
import { confirmSite } from '@/lib/confirm';
import StatusSummary from '@/components/features/StatusSummary';
import { Link } from 'react-router-dom';
import { useEvents,useCmsMutation } from '@/hooks/useCms';
import { saveEvent,deleteEvent,emptyEvent } from '@/lib/cms';
import type { DbEvent } from '@/types/cms';
import { STATUSES } from '@/constants/cms';
import { useApp } from '@/contexts/AppContext';
import EventForm from '@/components/forms/EventForm';
import QueryState from '@/components/features/QueryState';
export default function CmsEventsManager(){const {t}=useApp();const query=useEvents(false);const [edit,setEdit]=useState<Partial<DbEvent>|null>(null);const remove=useCmsMutation(deleteEvent);const update=useCmsMutation(saveEvent);return <div><div className="editor-heading"><h1>{t('إدارة الفعاليات','Event management')}</h1><button className="btn-primary" onClick={()=>setEdit(emptyEvent)}>{t('فعالية جديدة','New event')}</button></div><StatusSummary rows={query.data}/>{edit&&<EventForm initial={edit} onClose={()=>setEdit(null)}/>}<QueryState loading={query.isLoading} error={query.error} empty={!query.data?.length}>{query.data?.map(event=><article className="admin-content-row" key={event.id}><div><h2>{t(event.title_ar,event.title_en||event.title_ar)}</h2><p>{event.date} · {event.location}</p><p>{t(STATUSES.find(s=>s.value===event.publication_status)?.ar||'',STATUSES.find(s=>s.value===event.publication_status)?.en||'')} · {event.registered} {t('مشارك','participants')}</p></div><div className="row-actions"><button className="btn-outline" onClick={()=>setEdit(event)}>{t('تعديل','Edit')}</button><button className="btn-outline" disabled={update.isPending} onClick={()=>update.mutate({id:event.id,registration_open:!event.registration_open})}>{t(event.registration_open?'إغلاق التسجيل':'فتح التسجيل',event.registration_open?'Close registration':'Open registration')}</button><Link className="btn-outline" to={`/admin/registrations?event=${event.id}`}>{t('المسجلون','Registrations')}</Link><button className="btn-danger" disabled={remove.isPending} onClick={()=>{confirmSite(t('حذف الفعالية وكل تسجيلاتها نهائيًا؟','Permanently delete this event and its registrations?'),()=>remove.mutate(event.id));}}>{t('حذف','Delete')}</button></div></article>)}</QueryState></div>;}
