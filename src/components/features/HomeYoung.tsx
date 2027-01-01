import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { checked,supabase } from '@/lib/api';
import { useApp } from '@/contexts/AppContext';
import { useSiteSettings } from '@/hooks/useCms';
import type { YoungChild,YoungWork } from '@/types/management';
import YoungHero from '@/components/features/YoungHero';
import YoungCard from '@/components/features/YoungCard';
import YoungWorkCard from '@/components/features/YoungWorkCard';
import YoungGamesCard from '@/components/features/YoungGamesCard';
export default function HomeYoung(){const {t}=useApp();const settings=useSiteSettings();const query=useQuery({queryKey:['cms','young-home'],queryFn:async()=>checked(await supabase.from('brains_young').select('*').eq('published',true).eq('guardian_consent',true).order('featured',{ascending:false}).order('sort_order').limit(4)) as YoungChild[],refetchInterval:30000});const works=useQuery({queryKey:['cms','featured-young-works'],queryFn:async()=>checked(await supabase.from('brains_young_works').select('*').eq('published',true).eq('featured',true).order('sort_order').limit(2)) as YoungWork[],refetchInterval:30000});const children=query.data||[];const position=Math.min(children.length,Math.max(0,Number(settings.data?.young_games_order)||0));return <section className="site-container home-section"><YoungHero/><div className="young-grid">{children.slice(0,position).map(c=><YoungCard key={c.id} child={c}/>)}<YoungGamesCard/>{children.slice(position).map(c=><YoungCard key={c.id} child={c}/>)}</div>{!!works.data?.length&&<div className="three-grid">{works.data.map(work=><YoungWorkCard key={work.id} work={work}/>)}</div>}<div className="section-action"><Link to="/society/young" className="site-button secondary brand-button">{t('اكتشف براعم الابتكار','Explore Young Innovators')}</Link></div></section>;}
