import { useApp } from '@/contexts/AppContext';
import { useEvents } from '@/hooks/useCms';
import SectionHeading from '@/components/features/SectionHeading';
import QueryState from '@/components/features/QueryState';
import EventCard from '@/components/features/EventCard';
export default function HomeEvents(){const {t}=useApp();const query=useEvents();const today=new Date().toISOString().slice(0,10);const events=(query.data||[]).filter(e=>['upcoming','ongoing'].includes(e.status)&&(!e.date||(e.end_date||e.date)>=today)).slice(0,3);return <section id="events" className="home-events home-section"><div className="site-container"><SectionHeading title={t('الفعاليات القادمة','Upcoming events')} subtitle={t('فرص جديدة للتعلّم والتواصل والابتكار.','New opportunities to learn, connect, and innovate.')}/><QueryState loading={query.isLoading} error={query.error} empty={!events.length} emptyText={t('سيتم الإعلان عن الفعاليات القادمة قريبًا.','Upcoming events will be announced soon.')}><div className="three-grid">{events.map(event=><EventCard key={event.id} event={event}/>)}</div></QueryState></div></section>;}
