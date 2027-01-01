import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useCmsMutation } from '@/hooks/useCms';
import { checked,supabase } from '@/lib/api';
import type { ChallengeGift,ChallengeWinner } from '@/types/community';
const schema=z.object({gift_id:z.string(),message:z.string().max(4000)});
interface Props {winner:ChallengeWinner;gifts:ChallengeGift[];name:string}
export default function WinnerRewardForm({winner,gifts,name}:Props){const form=useForm<z.infer<typeof schema>>({resolver:zodResolver(schema),defaultValues:{gift_id:winner.gift_id||'',message:winner.message}});const save=useCmsMutation((v:z.infer<typeof schema>)=>supabase.from('brains_challenge_winners').update({...v,gift_id:v.gift_id||null}).eq('id',winner.id).select().single().then(checked));return <form className="admin-form asset-row" onSubmit={form.handleSubmit(v=>save.mutate(v))}><h3>الفائز: {name}</h3><label>الهدية<select {...form.register('gift_id')}><option value="">تكريم دون هدية محددة</option>{gifts.filter(g=>!g.archived||g.id===winner.gift_id).map(g=><option key={g.id} value={g.id}>{g.name}</option>)}</select></label><label>رسالة تهنئة للفائز<textarea {...form.register('message')}/></label><button className="btn-outline" disabled={save.isPending}>حفظ الهدية والتهنئة</button></form>;}
