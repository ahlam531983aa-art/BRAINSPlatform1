import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { checked,supabase } from '@/lib/api';
import type { SharedWork } from '@/types/community';
import QueryState from '@/components/features/QueryState';
import ReadOnlyFile from '@/components/features/ReadOnlyFile';
import WorkAssetsView from '@/components/features/WorkAssetsView';
export default function SharedYoungWork(){const {token=''}=useParams();const query=useQuery({queryKey:['cms','shared-work',token],queryFn:()=>supabase.rpc('brains_shared_work',{share_token:token}).then(checked) as Promise<SharedWork|null>,refetchInterval:5000,retry:false});const work=query.data;
 return <main id="main-content" className="brains-site site-container collection-page"><QueryState loading={query.isLoading} error={query.error}>{work?<article className="content-details"><span className="young-honor">عمل إبداعي — BRAINS</span><h1>{work.title}</h1><p className="long-copy">{work.description}</p>{work.cover_url&&<ReadOnlyFile url={work.cover_url} title={work.title} shareToken={token}/>}<WorkAssetsView assets={work.assets} title={work.title} kind={work.kind} shareToken={token}/></article>:<p className="site-empty">رابط المشاركة غير متاح أو ألغي أو سُحبت موافقة النشر. لا يعرض هذا الرابط بيانات الطالب أو بقية أعماله.</p>}</QueryState></main>;
}
