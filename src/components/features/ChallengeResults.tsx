import { Trophy } from 'lucide-react';
import { useChallengeResults } from '@/hooks/useCommunity';
import type { Challenge } from '@/types/community';
import GiftBox from '@/components/features/GiftBox';
import QueryState from '@/components/features/QueryState';
interface Props {challenge:Challenge}
export default function ChallengeResults({challenge}:Props){const query=useChallengeResults(challenge.id);if(!challenge.announced_at)return null;
 return <section className="challenge-results"><h2><Trophy size={24}/>الفائزون بالتحدي</h2><QueryState loading={query.isLoading} error={query.error}><div className="gift-grid">{query.data?.map(result=>result.mine?<GiftBox key={result.id} result={result} design={challenge.gift_design} image={challenge.gift_image}/>:<article className="winner-announcement" key={result.id}><Trophy size={28}/><h3>{result.name}</h3><p>{result.gift_name||'تكريم من BRAINS'}</p><p>{result.message}</p></article>)}</div></QueryState></section>;
}
