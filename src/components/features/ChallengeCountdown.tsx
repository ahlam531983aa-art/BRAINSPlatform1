import { Clock3 } from 'lucide-react';
import { useChallengeClock } from '@/hooks/useChallengeClock';
interface Props {end:string}
export default function ChallengeCountdown({end}:Props){const now=useChallengeClock();const seconds=Math.max(0,Math.floor((Date.parse(end)-now)/1000));const days=Math.floor(seconds/86400);const hours=Math.floor(seconds/3600)%24;const minutes=Math.floor(seconds/60)%60;
 return <div className="challenge-countdown"><Clock3 size={18}/><span>{seconds?`${days} يوم · ${hours} ساعة · ${minutes} دقيقة متبقية`:'انتهى وقت المشاركة'}</span></div>;
}
