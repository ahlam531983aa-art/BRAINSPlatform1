import { useEffect } from 'react';
import { Link,useParams } from 'react-router-dom';
import { useChallenge } from '@/hooks/useCommunity';
import { useChallengeClock } from '@/hooks/useChallengeClock';
import { challengePhase,PHASE_LABELS,formatMoment } from '@/lib/community';
import { checked,supabase,safeUrl } from '@/lib/api';
import { useApp } from '@/contexts/AppContext';
import QueryState from '@/components/features/QueryState';
import ChallengeCountdown from '@/components/features/ChallengeCountdown';
import ChallengeEntryForm from '@/components/forms/ChallengeEntryForm';
import ChallengeDiscussion from '@/components/features/ChallengeDiscussion';
import ChallengeResults from '@/components/features/ChallengeResults';
import WorkAssetsView from '@/components/features/WorkAssetsView';
import VideoEmbed from '@/components/features/VideoEmbed';
export default function PublicChallengeDetail(){const {id=''}=useParams();const query=useChallenge(id);const now=useChallengeClock();const {isAuthenticated}=useApp();const c=query.data;
 useEffect(()=>{const visitor=sessionStorage.getItem('brains-challenge-visitor')||crypto.randomUUID();sessionStorage.setItem('brains-challenge-visitor',visitor);void supabase.rpc('brains_view_challenge',{cid:id,visitor_id:visitor}).then(result=>{if(result.error)console.warn('Challenge view:',result.error.message);});},[id]);
 return <main id="main-content" className="brains-site site-container collection-page community-page"><Link className="site-link" to="/society/challenges">العودة إلى التحديات</Link><QueryState loading={query.isLoading} error={query.error} empty={!c}>{c&&<div className="challenge-detail-layout"><article className="challenge-detail"><span className="young-honor">{PHASE_LABELS[challengePhase(c,now)]}</span><h1>{c.title}</h1><p>BRAINS · الجمعية البحرينية للباحثين والمخترعين</p>{c.cover_url&&<img className="detail-cover" src={c.cover_url} alt={c.title}/>}<p className="long-copy">{c.description}</p>{c.story&&<section className="challenge-story long-copy">{c.story}</section>}{c.question&&<section className="challenge-question"><h2>سؤال التحدي</h2><p>{c.question}</p></section>}{c.youtube_url&&<VideoEmbed url={c.youtube_url} title={c.title}/>} {c.game_url&&<a className="btn-outline" href={safeUrl(c.game_url)} target="_blank" rel="noopener noreferrer">افتح اللعبة التفاعلية</a>}<WorkAssetsView assets={c.assets} title={c.title} kind="document"/><ChallengeResults challenge={c}/>{isAuthenticated?<ChallengeEntryForm id={id} allowAttachments={c.allow_attachments} closed={challengePhase(c,now)!=='open'||c.paused}/>:<Link className="site-button brand-button" to="/login">سجل الدخول للمشاركة في التحدي</Link>}<ChallengeDiscussion id={id} privacy={c.comments_privacy}/></article><aside className="challenge-rail"><h2>مساحة للإبداع</h2><ChallengeCountdown end={c.ends_at}/><p>البداية: {formatMoment(c.starts_at)}</p><p>النهاية: {formatMoment(c.ends_at)}</p>{c.audience&&<p>الفئة المستهدفة: {c.audience}</p>}<h3>شروط المشاركة</h3><p className="long-copy">{c.rules||'اتبع التعليمات واحترم المشاركين.'}</p><h3>اختيار الفائز</h3><p className="long-copy">{c.selection_rules||'مراجعة الإدارة للمشاركات المستوفية للشروط.'}</p><span className="muted-copy">{c.views} مشاهدة مسجلة</span></aside></div>}</QueryState></main>;
}
