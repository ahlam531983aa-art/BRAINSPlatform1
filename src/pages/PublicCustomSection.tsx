import { useParams } from 'react-router-dom';
import { useSections } from '@/hooks/useSections';
import { safeUrl } from '@/lib/api';
import QueryState from '@/components/features/QueryState';
export default function PublicCustomSection(){const {slug}=useParams();const query=useSections();const section=query.data?.find(s=>s.id===`custom:${slug}`&&s.visible&&!s.archived);return <main id="main-content" className="brains-site site-container collection-page"><QueryState loading={query.isLoading} error={query.error} empty={!section}>{section&&<article className="content-details">{section.image_url&&<img className="detail-cover" src={safeUrl(section.image_url)} alt={section.title_ar}/>}<h1>{section.title_ar}</h1><p className="long-copy">{section.body}</p></article>}</QueryState></main>;}
