import { Heart,LockKeyhole } from 'lucide-react';
import { useDiscussion } from '@/hooks/useCommunity';
import { useApp } from '@/contexts/AppContext';
import { useCmsMutation } from '@/hooks/useCms';
import { checked,supabase } from '@/lib/api';
import { formatMoment } from '@/lib/community';
import QueryState from '@/components/features/QueryState';
import WorkAssetsView from '@/components/features/WorkAssetsView';
interface Props {id:string;privacy:'private'|'public'}
export default function ChallengeDiscussion({id,privacy}:Props){const {isAuthenticated}=useApp();const query=useDiscussion(id,false,isAuthenticated);const like=useCmsMutation((eid:string)=>supabase.rpc('brains_like_challenge',{eid}).then(checked));
 return <section className="challenge-discussion"><h2>المشاركات والمناقشة</h2>{privacy==='private'&&<p className="site-notice"><LockKeyhole size={18}/>التعليقات خاصة؛ لا يراها إلا صاحبها والمالك.</p>}{!isAuthenticated?<p className="site-empty">سجل الدخول لمشاهدة التعليقات المسموح بها.</p>:<QueryState loading={query.isLoading} error={query.error} empty={!query.data?.length}>{query.data?.map(entry=><article className="challenge-comment" key={entry.id}><div className="challenge-author"><span className="challenge-avatar">{entry.display_name.slice(0,1)}</span><div><strong>{entry.display_name} {entry.mine?'· أنت':''}</strong><p>{formatMoment(entry.created_at)} · {entry.kind==='answer'?'إجابة':'تعليق'}</p></div></div><p className="long-copy">{entry.body}</p><WorkAssetsView assets={entry.assets} title="مرفق المشاركة" kind="document"/>{privacy==='public'&&<button className="btn-outline" disabled={like.isPending} onClick={()=>like.mutate(entry.id)} aria-pressed={entry.liked}><Heart size={18} fill={entry.liked?'currentColor':'none'}/>{entry.likes||0} إعجاب</button>}</article>)}</QueryState>}</section>;
}
