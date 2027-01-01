import { checked,supabase } from '@/lib/api';
import type { Challenge,ChallengeEntry,ChallengeGift,ChallengeWinner,ChallengeResult } from '@/types/community';
import type { YoungAsset } from '@/types/management';
export async function getChallenges(owner=false):Promise<Challenge[]>{let query=supabase.from('brains_challenges').select('*').order('sort_order').order('starts_at',{ascending:false});if(!owner)query=query.in('status',['published','scheduled']).lte('publish_at',new Date().toISOString());return checked(await query) as Challenge[];}
export async function getChallenge(id:string):Promise<Challenge|null>{return checked(await supabase.from('brains_challenges').select('*').eq('id',id).maybeSingle()) as Challenge|null;}
export async function saveChallenge(payload:Partial<Challenge>,uid:string){const {id,...values}=payload;const q=id?supabase.from('brains_challenges').update(values).eq('id',id):supabase.from('brains_challenges').insert({...values,user_id:uid});return checked(await q.select().single()) as Challenge;}
export async function discussion(id:string,owner=false):Promise<ChallengeEntry[]>{return owner?checked(await supabase.from('brains_challenge_entries').select('*').eq('challenge_id',id).order('created_at',{ascending:false})) as ChallengeEntry[]:checked(await supabase.rpc('brains_challenge_discussion',{cid:id})) as ChallengeEntry[];}
export async function submitEntry(id:string,kind:string,name:string,body:string,assets:YoungAsset[]){return checked(await supabase.rpc('brains_submit_challenge',{cid:id,entry_kind:kind,name,content:body,attachments:assets}));}
export async function challengeResults(id:string):Promise<ChallengeResult[]>{return checked(await supabase.rpc('brains_challenge_results',{cid:id})) as ChallengeResult[];}
export async function getGifts(id:string):Promise<ChallengeGift[]>{return checked(await supabase.from('brains_challenge_gifts').select('*').eq('challenge_id',id)) as ChallengeGift[];}
export async function getWinners(id:string):Promise<ChallengeWinner[]>{return checked(await supabase.from('brains_challenge_winners').select('*').eq('challenge_id',id)) as ChallengeWinner[];}
export function challengePhase(c:Challenge,now=Date.now()):'upcoming'|'open'|'ended'|'announced'{return c.announced_at?'announced':now>=Date.parse(c.ends_at)?'ended':now<Date.parse(c.starts_at)?'upcoming':'open';}
export const PHASE_LABELS={upcoming:'قادم',open:'مفتوح للمشاركة',ended:'انتهى',announced:'تم إعلان الفائز'};
export function formatMoment(value:string){return new Date(value).toLocaleString('ar-BH',{dateStyle:'medium',timeStyle:'short'});}
