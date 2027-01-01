import { Link } from 'react-router-dom';
import { CalendarDays, MapPin, Clock, ChevronLeft } from 'lucide-react';
import type { DbEvent } from '@/types/cms';
import { useApp } from '@/contexts/AppContext';
import { EVENT_TYPES } from '@/constants';
import { safeUrl } from '@/lib/api';
interface Props { event:DbEvent }
export default function EventCard({event}:Props){const {t,language}=useApp();const type=EVENT_TYPES[event.event_type as keyof typeof EVENT_TYPES];return <article className="event-card"><div className="event-card-top"><CalendarDays size={28}/><span>{type?t(type.ar,type.en):event.event_type}</span></div>{event.image_url?<img src={safeUrl(event.image_url)} alt={event.image_alt||event.title_ar} loading="lazy"/>:<div className="event-image-empty"><CalendarDays size={48}/></div>}<h3>{t(event.title_ar,event.title_en||event.title_ar)}</h3><p><CalendarDays size={17}/>{event.date?new Date(event.date+'T12:00:00').toLocaleDateString(language==='ar'?'ar-BH':'en-GB',{day:'numeric',month:'long',year:'numeric'}):t('يُعلن قريبًا','To be announced')}</p>{event.time&&<p><Clock size={17}/>{event.time}</p>}<p><MapPin size={17}/>{event.location||t('يُعلن قريبًا','To be announced')}</p><p className="event-description">{t(event.description_ar||'',event.description_en||event.description_ar||'')}</p><Link className="site-button secondary brand-button" to={`/society/events/${event.id}`}>{t('التفاصيل والتسجيل','Details & registration')}<ChevronLeft size={18}/></Link></article>;}
