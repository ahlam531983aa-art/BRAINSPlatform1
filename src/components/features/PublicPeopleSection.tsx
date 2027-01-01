import { useApp } from '@/contexts/AppContext';
import { useManagedPeople } from '@/hooks/useManagedPeople';
import { useSections } from '@/hooks/useSections';
import ManagedPersonCard from '@/components/features/ManagedPersonCard';
interface Props {group:'board'|'credits'}
export default function PublicPeopleSection({group}:Props){const {t}=useApp();const sections=useSections();const section=sections.data?.find(s=>s.id===group);const query=useManagedPeople(group);if(!section?.visible||section.archived||!query.data?.length)return null;return <section className={`brains-site home-section ${group==='credits'?'credits-section':''}`} id={group}><div className="site-container"><div className="site-heading"><h2>{t(section.title_ar,section.title_en||section.title_ar)}</h2></div><div className={`people-directory ${group==='board'?'board-directory':''}`}>{query.data.map((person,index)=><ManagedPersonCard key={person.id} person={person} featured={group==='board'&&index===0}/>)}</div></div></section>;}
