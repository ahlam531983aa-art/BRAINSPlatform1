import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { checked,supabase,safeUrl } from '@/lib/api';
import type { DbMember } from '@/types/cms';
import { useApp } from '@/contexts/AppContext';
import QueryState from '@/components/features/QueryState';
export default function PublicMemberDetail(){const {id}=useParams();const {t}=useApp();const query=useQuery({queryKey:['cms','public-member',id],queryFn:async()=>checked(await supabase.from('cms_public_members').select('*').eq('id',id!).maybeSingle()) as Partial<DbMember>|null});return <main className="brains-site site-container collection-page" id="main-content"><QueryState loading={query.isLoading} error={query.error} empty={!query.data}>{query.data&&<article className="content-details">{query.data.avatar_url&&<img className="detail-cover" src={safeUrl(query.data.avatar_url)} alt={query.data.name_ar}/>}<h1>{t(query.data.name_ar||'',query.data.name_en||query.data.name_ar||'')}</h1><p>{query.data.public_bio}</p></article>}</QueryState></main>;}
