import { useState } from 'react';
import { Gift,Plus } from 'lucide-react';
import { useGifts } from '@/hooks/useCommunity';
import type { ChallengeGift } from '@/types/community';
import ChallengeGiftForm from '@/components/forms/ChallengeGiftForm';
import QueryState from '@/components/features/QueryState';
interface Props {id:string}
export default function ChallengeGiftsManager({id}:Props){const query=useGifts(id);const [edit,setEdit]=useState<Partial<ChallengeGift>|null>(null);
 return <section className="editor-panel"><div className="editor-heading"><h2><Gift size={22}/>الهدايا والمكافآت</h2><button className="btn-outline" onClick={()=>setEdit({})}><Plus size={18}/>إضافة هدية</button></div>{edit&&<ChallengeGiftForm key={edit.id||'new'} initial={edit} challengeId={id} onClose={()=>setEdit(null)}/>}<QueryState loading={query.isLoading} error={query.error} empty={!query.data?.length}>{query.data?.map(gift=><article className="admin-content-row" key={gift.id}>{gift.image_url&&<img className="file-thumbnail" src={gift.image_url} alt={gift.name}/>}<div><h3>{gift.name}</h3><p>{gift.description}</p>{gift.archived&&<p>محذوفة من الخيارات / محفوظة بالأرشيف</p>}</div><button className="btn-outline" onClick={()=>setEdit(gift)}>تعديل / حذف من الخيارات</button></article>)}</QueryState></section>;
}
