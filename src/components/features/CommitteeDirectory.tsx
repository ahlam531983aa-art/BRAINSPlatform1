import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { checked,supabase } from '@/lib/api';
import { useApp } from '@/contexts/AppContext';
interface Props {id:string}
interface Member {member_id:string;name_ar:string;name_en:string;role:string}
export default function CommitteeDirectory({id}:Props){const {t}=useApp();const query=useQuery({queryKey:['cms','committee-directory',id],queryFn:async()=>checked(await supabase.from('cms_committee_directory').select('*').eq('committee_id',id)) as Member[]});if(!query.data?.length)return null;return <section><h2>{t('الأعضاء المرتبطون باللجنة','Linked committee members')}</h2><ul>{query.data.map(m=><li key={m.member_id}><Link to={`/society/member/${m.member_id}`} className="site-link">{t(m.name_ar,m.name_en||m.name_ar)}</Link> — {m.role}</li>)}</ul></section>;}
