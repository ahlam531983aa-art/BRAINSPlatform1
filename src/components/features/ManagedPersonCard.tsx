import { useApp } from '@/contexts/AppContext';
import { useState } from 'react';
import { UserRound } from 'lucide-react';
import type { ManagedPerson } from '@/types/management';
import { safeUrl } from '@/lib/api';
interface Props {person:ManagedPerson;featured?:boolean}
export default function ManagedPersonCard({person,featured=false}:Props){const {t}=useApp();const [expanded,setExpanded]=useState(false);return <article className={`managed-person-card ${featured?'chairperson':''}`}>{person.image_url?<img src={safeUrl(person.image_url)} alt={person.name} loading="lazy"/>:<div className="person-placeholder"><UserRound size={56}/></div>}<div><p className="person-position">{person.position}</p><h3>{person.name}</h3>{person.bio&&<><p className={expanded?'long-copy':'long-copy line-clamp-3'}>{person.bio}</p>{person.bio.length>180&&<button className="site-link" aria-expanded={expanded} onClick={()=>setExpanded(!expanded)}>{t(expanded?'عرض أقل':'اقرأ المزيد',expanded?'Show less':'Read more')}</button>}</>}</div></article>;}
