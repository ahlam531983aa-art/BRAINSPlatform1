import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { checked,supabase,safeUrl } from '@/lib/api';
import type { DbMember } from '@/types/cms';
import { useApp } from '@/contexts/AppContext';
import HomePeople from '@/components/features/HomePeople';
import SectionHeading from '@/components/features/SectionHeading';
import QueryState from '@/components/features/QueryState';
export default function PublicMembers(){const {t}=useApp();const query=useQuery({queryKey:['cms','directory'],queryFn:async()=>checked(await supabase.from('cms_public_members').select('*')) as Partial<DbMember>[],refetchInterval:30000});return <main className="brains-site" id="main-content"><HomePeople/><section className="site-container home-section"><SectionHeading title={t('دليل الأعضاء','Member directory')} subtitle={t('يُعرض فقط الأعضاء النشطون الذين وافقوا على نشر بياناتهم العامة.','Only active members who consented to publish their public details are listed.')}/><QueryState loading={query.isLoading} error={query.error} empty={!query.data?.length}><div className="three-grid">{query.data?.map(m=><article className="content-card" key={m.id}>{m.avatar_url&&<img src={safeUrl(m.avatar_url)} alt={m.name_ar} loading="lazy"/>}<div><h2>{t(m.name_ar||'',m.name_en||m.name_ar||'')}</h2><p>{m.public_bio}</p><Link className="site-link" to={`/society/member/${m.id}`}>{t('الملف العام','Public profile')}</Link></div></article>)}</div></QueryState><div className="section-action"><Link className="site-button secondary brand-button" to="/membership-registration">{t('طلب عضوية','Apply for membership')}</Link></div></section></main>;}
