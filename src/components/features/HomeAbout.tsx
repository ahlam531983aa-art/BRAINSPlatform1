import { Eye, Target } from 'lucide-react';
import { useApp } from '@/contexts/AppContext';
import { useSiteSettings } from '@/hooks/useCms';
import SectionHeading from '@/components/features/SectionHeading';
import QueryState from '@/components/features/QueryState';
export default function HomeAbout(){const {t,language}=useApp();const query=useSiteSettings();const text=(key:string)=>String(query.data?.[`${key}_${language==='ar'?'ar':'en'}`]||'');return <section id="about" className="site-container home-section"><SectionHeading title={t('من نحن','About us')} subtitle={text('about')}/><QueryState loading={query.isLoading} error={query.error}><div className="purpose-grid">{[{key:'vision',ar:'رؤيتنا',en:'Our vision',Icon:Eye},{key:'mission',ar:'رسالتنا',en:'Our mission',Icon:Target}].map(({key,ar,en,Icon})=><article className={`purpose-card ${key}`} key={key}><div className="purpose-icon"><Icon size={46} strokeWidth={1.8}/></div><div><h3>{t(ar,en)}</h3><p>{text(key)}</p></div></article>)}</div></QueryState></section>;}
