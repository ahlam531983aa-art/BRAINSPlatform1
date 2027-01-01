import { useLocation } from 'react-router-dom';
import PublicPeopleSection from '@/components/features/PublicPeopleSection';
export default function PublicPeople(){const {pathname}=useLocation();const group=pathname.endsWith('/credits')?'credits':'board';return <main id="main-content" className="brains-site collection-page"><PublicPeopleSection group={group==='credits'?'credits':'board'}/></main>;}
