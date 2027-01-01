import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles,Plus } from 'lucide-react';
import { useChallenges,useDiscussion } from '@/hooks/useCommunity';
import { useCmsMutation } from '@/hooks/useCms';
import { useApp } from '@/contexts/AppContext';
import { saveChallenge,challengePhase,PHASE_LABELS } from '@/lib/community';
import type { Challenge } from '@/types/community';
import QueryState from '@/components/features/QueryState';
import ChallengeForm from '@/components/forms/ChallengeForm';
import ChallengeModeration from '@/components/features/ChallengeModeration';
import ChallengeGiftsManager from '@/components/features/ChallengeGiftsManager';
import ChallengeWinnersManager from '@/components/features/ChallengeWinnersManager';
import { confirmSite } from '@/lib/confirm';
export default function OwnerChallenges(){const {currentUser}=useApp();const query=useChallenges(true);const [selected,setSelected]=useState('');const [edit,setEdit]=useState<Partial<Challenge>|null>(null);const [tab,setTab]=useState('entries');const entries=useDiscussion(selected,true);const c=query.data?.find(row=>row.id===selected);const change=useCmsMutation((p:Partial<Challenge>)=>saveChallenge(p,currentUser!.id));
 return <div className="owner-studio"><div className="studio-heading"><div><h1><Sparkles/>إدارة التحدي المجتمعي</h1><p>إنشاء وجدولة ومراجعة مشاركات واختيار فائزين وهدايا — بخصوصية مطبقة على الخادم.</p></div><button className="btn-primary" onClick={()=>setEdit({})}><Plus size={18}/>إنشاء تحدٍ</button></div>{edit&&<ChallengeForm key={edit.id||'new'} initial={edit} onClose={()=>setEdit(null)}/>}<QueryState loading={query.isLoading} error={query.error} empty={!query.data?.length}>{query.data?.map(row=><article className="admin-content-row" key={row.id}><div><h2>{row.title}</h2><p>{row.status==='draft'?'مسودة':row.status==='archived'?'محذوف من العرض / محفوظ':PHASE_LABELS[challengePhase(row)]} · {row.views} مشاهدة</p></div><div className="row-actions"><button className="btn-outline" onClick={()=>setSelected(row.id)}>إدارة المشاركات والهدايا</button><button className="btn-outline" onClick={()=>setEdit(row)}>تعديل / تمديد / جدولة</button><button className="btn-outline" disabled={change.isPending} onClick={()=>{confirmSite('حذف التحدي من العرض مع الاحتفاظ بالمشاركات والنتائج والملفات؟',()=>change.mutate({id:row.id,status:'archived'}));}}>حذف من العرض</button><Link className="btn-outline" to={`/society/challenges/${row.id}`}>معاينة</Link></div></article>)}</QueryState>
 {c&&<section><div className="studio-heading"><div><h2>{c.title}</h2><p>{entries.data?.filter(e=>e.kind==='answer').length||0} مشارك · {entries.data?.filter(e=>e.kind==='comment').length||0} تعليق · {c.views} مشاهدة</p></div><button className="btn-outline" disabled={change.isPending} onClick={()=>change.mutate({id:c.id,paused:!c.paused})}>{c.paused?'استئناف المشاركة':'إيقاف المشاركة'}</button></div><nav className="studio-tabs">{[['entries','الإجابات والتعليقات'],['gifts','الهدايا والصندوق'],['winners','الفائزون والنتائج']].map(([key,label])=><button key={key} className={key===tab?'active':''} onClick={()=>setTab(key)}>{label}</button>)}</nav><QueryState loading={entries.isLoading} error={entries.error}>{tab==='entries'?<ChallengeModeration entries={entries.data||[]}/>:tab==='gifts'?<><button className="btn-outline" onClick={()=>setEdit(c)}>تغيير تصميم صندوق الهدايا</button><ChallengeGiftsManager id={c.id}/></>:<ChallengeWinnersManager challenge={c} entries={entries.data||[]}/>}</QueryState></section>}
 </div>;
}
