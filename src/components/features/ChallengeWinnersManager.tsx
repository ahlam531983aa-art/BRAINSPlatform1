import { useState } from 'react';
import { useChallengeClock } from '@/hooks/useChallengeClock';
import { Trophy,Shuffle } from 'lucide-react';
import { useWinners,useGifts } from '@/hooks/useCommunity';
import { useCmsMutation } from '@/hooks/useCms';
import { useApp } from '@/contexts/AppContext';
import { checked,supabase } from '@/lib/api';
import { saveChallenge } from '@/lib/community';
import type { Challenge,ChallengeEntry } from '@/types/community';
import WinnerRewardForm from '@/components/forms/WinnerRewardForm';
import QueryState from '@/components/features/QueryState';
interface Props {challenge:Challenge;entries:ChallengeEntry[]}
import { confirmSite } from '@/lib/confirm';
export default function ChallengeWinnersManager({challenge:c,entries}:Props){const {currentUser}=useApp();const winners=useWinners(c.id);const gifts=useGifts(c.id);const [entryId,setEntryId]=useState('');const [count,setCount]=useState(1);const now=useChallengeClock();const allowed=now>=Date.parse(c.ends_at)||c.allow_early_winners;
 const choose=useCmsMutation((eid:string)=>supabase.from('brains_challenge_winners').insert({challenge_id:c.id,entry_id:eid,user_id:currentUser!.id}).select().single().then(checked));const random=useCmsMutation((quantity:number)=>supabase.rpc('brains_random_winners',{cid:c.id,quantity}).then(checked));const announce=useCmsMutation(()=>saveChallenge({id:c.id,announced_at:new Date().toISOString()},currentUser!.id));
 const eligible=entries.filter(e=>e.kind==='answer'&&e.eligible&&!e.hidden&&!winners.data?.some(w=>w.entry_id===e.id));
 return <section className="editor-panel"><h2><Trophy size={22}/>اختيار الفائزين وإعلان النتائج</h2>{!allowed&&<p className="site-notice">لا يسمح باختيار الفائزين قبل النهاية؛ الاستثناء يحتاج موافقة صريحة من إعدادات التحدي.</p>}<div className="form-two admin-form"><label>مشاركة مستوفية للشروط<select value={entryId} onChange={e=>setEntryId(e.target.value)}><option value="">اختر مشاركًا</option>{eligible.map(e=><option key={e.id} value={e.id}>{e.display_name}</option>)}</select></label><label>عدد الفائزين العشوائيين<input type="number" min={1} max={100} value={count} onChange={e=>setCount(Number(e.target.value))}/></label></div><div className="row-actions"><button className="btn-outline" disabled={!allowed||!entryId||choose.isPending} onClick={()=>choose.mutate(entryId)}>اختيار يدوي</button><button className="btn-outline" disabled={!allowed||random.isPending||!eligible.length} onClick={()=>{confirmSite('اختيار عشوائي من المشاركات التي اعتمدت استيفاءها للشروط؟',()=>random.mutate(count));}}><Shuffle size={18}/>اختيار عشوائي</button></div>
 <QueryState loading={winners.isLoading||gifts.isLoading} error={winners.error||gifts.error}>{winners.data?.map(w=><WinnerRewardForm key={`${w.id}:${w.gift_id}:${w.message}`} winner={w} gifts={gifts.data||[]} name={entries.find(e=>e.id===w.entry_id)?.display_name||'فائز'}/>)}</QueryState><button className="btn-outline" disabled={!allowed||!winners.data?.length||announce.isPending} onClick={()=>{confirmSite('نشر أسماء الفائزين وهداياهم وفتح الصناديق في صفحة التحدي؟',()=>announce.mutate());}}>إعلان الفائزين وفتح صناديق الهدايا</button>{c.announced_at&&<p className="site-notice">أُعلنت النتائج. تغييرات الهدايا والتهنئة تظهر بعد الحفظ.</p>}</section>;
}
