import { Link } from 'react-router-dom';
import { UsersRound, UserRound } from 'lucide-react';
import { useApp } from '@/contexts/AppContext';
import { useCmsItems } from '@/hooks/useCms';
import { safeUrl } from '@/lib/api';
import SectionHeading from '@/components/features/SectionHeading';
import QueryState from '@/components/features/QueryState';
export default function HomePeople(){const {t}=useApp();const query=useCmsItems('person');return <section className="site-container home-section" id="members"><SectionHeading title={t('الأعضاء الشرفيون والفخريون','Honorary and distinguished members')}/><QueryState loading={query.isLoading} error={query.error}><div className="people-groups">{[['honorary','الأعضاء الشرفيون','Honorary members'],['distinguished','الأعضاء الفخريون','Distinguished members']].map(([category,ar,en])=><div className={`people-group ${category}`} key={category}><h3><UsersRound size={22}/>{t(ar,en)}</h3><div className="people-cards">{(query.data||[]).filter(p=>p.category===category).slice(0,4).map(p=><Link to={`/society/content/${p.id}`} key={p.id} className="person-card">{p.image_url?<img src={safeUrl(p.image_url)} alt={p.image_alt||p.title_ar} loading="lazy"/>:<UserRound size={48}/>}<h4>{t(p.title_ar,p.title_en||p.title_ar)}</h4><p>{p.metadata.position}</p></Link>)}</div>{!(query.data||[]).some(p=>p.category===category)&&<p className="site-empty">{t('تُعرض الأسماء بعد اعتماد بياناتها.','Names will appear after approval.')}</p>}</div>)}</div></QueryState></section>;}
