import { useState } from 'react';
import { Gift,Sparkles } from 'lucide-react';
import type { ChallengeResult } from '@/types/community';
interface Props {result:ChallengeResult;design:string;image?:string}
export default function GiftBox({result,design,image}:Props){const [open,setOpen]=useState(false);
 return <article className={`gift-experience ${open?'opened':''} gift-${design}`}><h3>تهانينا {result.name}</h3><p>لديك صندوق هدايا من BRAINS</p><button className="gift-box-button" aria-expanded={open} onClick={()=>setOpen(v=>!v)}>{image&&design==='image'?<img src={image} alt="صندوق الهدايا"/>:<Gift size={80}/>}<span>{open?'إغلاق الصندوق':'افتح صندوق الهدايا'}</span></button>{open&&<div className="gift-reveal"><Sparkles size={24}/><h3>{result.gift_name||'تكريم من BRAINS'}</h3>{result.gift_image&&<img src={result.gift_image} alt={result.gift_name||'الهدية'}/>}<p>{result.gift_description}</p><p>{result.message||'شكرًا لإبداعك ومشاركتك المجتمعية.'}</p></div>}</article>;
}
