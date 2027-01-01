import HomeAbout from '@/components/features/HomeAbout';
import { useCmsItems } from '@/hooks/useCms';
import { useApp } from '@/contexts/AppContext';
import QueryState from '@/components/features/QueryState';
import ContentCard from '@/components/features/ContentCard';
import PublicPeopleSection from '@/components/features/PublicPeopleSection';
export default function PublicAbout(){const {t}=useApp();const query=useCmsItems('page');return <main className="brains-site" id="main-content"><section className="site-container home-section"><h1>{t('الجمعية البحرينية للباحثين والمخترعين','Bahrain Society of Researchers and Inventors')}</h1><p>BRAINS</p></section><HomeAbout/><section className="site-container home-section"><h2>{t('تعرف على الجمعية','Discover the society')}</h2><QueryState loading={query.isLoading} error={query.error}><div className="three-grid">{(query.data||[]).filter(i=>i.category==='about').map(i=><ContentCard key={i.id} item={i}/>)}</div></QueryState></section><PublicPeopleSection group="board"/></main>;}
