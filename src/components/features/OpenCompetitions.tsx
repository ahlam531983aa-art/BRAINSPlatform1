import { useQuery } from '@tanstack/react-query';
import { checked,supabase } from '@/lib/api';
import { Link } from 'react-router-dom';
import { useApp } from '@/contexts/AppContext';
interface Competition {id:string;title_ar:string;title_en:string;description:string;deadline:string;criteria:string}
export default function OpenCompetitions(){const {t}=useApp();const query=useQuery({queryKey:['cms','open-competitions'],queryFn:async()=>checked(await supabase.rpc('brains_open_competitions')) as Competition[]});if(!query.data?.length)return null;return <section className="editor-panel"><h2>{t('المسابقات المفتوحة','Open competitions')}</h2>{query.data.map(c=><article key={c.id}><h3>{t(c.title_ar,c.title_en||c.title_ar)}</h3><p>{c.description}</p><p>{t('آخر موعد','Deadline')}: {c.deadline||t('غير محدد','Not specified')}</p><p>{c.criteria}</p><Link to="/contact" className="site-link">{t('تواصل بشأن الترشيح','Contact us about nomination')}</Link></article>)}</section>;}
