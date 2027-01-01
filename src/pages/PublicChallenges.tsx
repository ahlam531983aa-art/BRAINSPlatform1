import { useApp } from '@/contexts/AppContext';
import { useSearchParams,Link } from 'react-router-dom';
import { Gift,Sparkles } from 'lucide-react';
import { useChallenges } from '@/hooks/useCommunity';
import { useChallengeClock } from '@/hooks/useChallengeClock';
import { challengePhase } from '@/lib/community';
import ChallengeCard from '@/components/features/ChallengeCard';
import QueryState from '@/components/features/QueryState';
export default function PublicChallenges(){const {t}=useApp();const query=useChallenges();const now=useChallengeClock();const [params,setParams]=useSearchParams();const tab=params.get('state')||'all';const rows=query.data?.filter(c=>tab==='all'||challengePhase(c,now)===tab)||[];
 return <main id="main-content" className="brains-site site-container collection-page community-page"><section className="community-hero"><div><span><Sparkles size={18}/> BRAINS COMMUNITY</span><h1>{t('التحدي المجتمعي','Community challenge')}</h1><p>{t('فكرة صغيرة، احتمال كبير. اقرأ التحدي، شارك إبداعك، واكتشف ما ينتظرك داخل صندوق الهدايا.','A small idea, a world of possibility. Read the challenge, share your creativity and discover the rewards.')}</p><Link className="site-link" to="/membership-registration">{t('انضم إلى مجتمع BRAINS','Join the BRAINS community')}</Link></div><div className="community-hero-art" aria-hidden="true"><Gift size={120}/><span>{t('فكّر · أبدع · شارك','Think · Create · Share')}</span></div></section>
 <nav className="portfolio-tabs" aria-label={t('أرشيف التحديات','Challenge archive')}>{[['all','كل التحديات'],['upcoming','القادمة'],['open','النشطة'],['ended','المنتهية'],['announced','الفائزون والهدايا']].map(([key,label])=><button className={`btn-outline ${tab===key?'active':''}`} key={key} onClick={()=>setParams(key==='all'?{}:{state:key})}>{t(label,({all:'All challenges',upcoming:'Upcoming',open:'Active',ended:'Ended',announced:'Winners & gifts'} as Record<string,string>)[key])}</button>)}</nav>
 <QueryState loading={query.isLoading} error={query.error} empty={!rows.length}><div className="challenge-feed">{rows.map((c,i)=><ChallengeCard key={c.id} challenge={c} featured={i===0}/>)}</div></QueryState></main>;
}
