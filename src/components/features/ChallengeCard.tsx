import { useApp } from '@/contexts/AppContext';
import { Link } from 'react-router-dom';
import { Sparkles,ArrowLeft } from 'lucide-react';
import { challengePhase,PHASE_LABELS,formatMoment } from '@/lib/community';
import type { Challenge } from '@/types/community';
import ChallengeCountdown from '@/components/features/ChallengeCountdown';
import { useChallengeClock } from '@/hooks/useChallengeClock';
interface Props {challenge:Challenge;featured?:boolean}
export default function ChallengeCard({challenge:c,featured=false}:Props){const {t,language}=useApp();const now=useChallengeClock();return <article className={`challenge-card ${featured?'featured':''}`}>
 {c.cover_url?<img src={c.cover_url} alt={c.title} loading="lazy"/>:<div className="challenge-cover-empty"><Sparkles size={48}/><span>BRAINS COMMUNITY</span></div>}
 <div className="challenge-card-content"><div className="challenge-author"><span className="challenge-avatar">B</span><div><strong>BRAINS</strong><p>{t('الجمعية البحرينية للباحثين والمخترعين','Bahrain Society of Researchers and Inventors')}</p></div></div><span className="young-honor">{t(PHASE_LABELS[challengePhase(c,now)],({upcoming:'Upcoming',open:'Active',ended:'Ended',announced:'Announced',paused:'Paused',draft:'Draft'} as Record<string,string>)[challengePhase(c,now)]||'Unavailable')}{c.paused?t(' · المشاركة موقوفة',' · Participation paused'):''}</span><h2>{c.title}</h2><p className="line-clamp-3">{c.description}</p><p className="challenge-date">{new Date(c.starts_at).toLocaleString(language==='ar'?'ar-BH':'en-BH')} — {new Date(c.ends_at).toLocaleString(language==='ar'?'ar-BH':'en-BH')}</p><ChallengeCountdown end={c.ends_at}/><Link className="site-link" to={`/society/challenges/${c.id}`}>{t('اكتشف التحدي وشارك','Explore challenge & participate')} <ArrowLeft size={18}/></Link></div></article>;}
