import { useApp } from '@/contexts/AppContext';
import { WORK_EN } from '@/constants/workLabels';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Plus,Eye,EyeOff,Trash2 } from 'lucide-react';
import { getWorks,WORK_LABELS,saveManaged } from '@/lib/management';
import { checked,supabase } from '@/lib/api';
import { useCmsMutation } from '@/hooks/useCms';
import type { YoungWork } from '@/types/management';
import YoungWorkForm from '@/components/forms/YoungWorkForm';
import QueryState from '@/components/features/QueryState';
import WorkShareControl from '@/components/features/WorkShareControl';
interface Props {childId:string;name:string}
import { confirmSite } from '@/lib/confirm';
export default function YoungWorksManager({childId,name}:Props){const {t}=useApp();const [edit,setEdit]=useState<Partial<YoungWork>|null>(null);const query=useQuery({queryKey:['cms','young-works',childId,false],queryFn:()=>getWorks(childId,false),refetchInterval:30000});const remove=useCmsMutation((id:string)=>supabase.rpc('brains_remove_work',{work_id:id}).then(checked));const toggle=useCmsMutation((w:YoungWork)=>saveManaged('brains_young_works',{id:w.id,published:!w.published}));return <section className="editor-panel"><div className="editor-heading"><div><h2>{t('أعمال','Work by')} {name}</h2><p className="muted-copy">{t('أعمال وقصص وملفات وروابط ومشاركات متجددة.','Creative work, stories, files, links and participation.')}</p></div><button className="btn-primary" onClick={()=>setEdit({})}><Plus size={18}/>{t('إضافة عمل','Add work')}</button></div>{edit&&<YoungWorkForm key={edit.id||'new'} childId={childId} work={edit} onClose={()=>setEdit(null)}/>}<QueryState loading={query.isLoading} error={query.error} empty={!query.data?.length}>{query.data?.map(work=><article className="admin-content-row" key={work.id}><div><h3>{work.title}</h3><p>{t(WORK_LABELS[work.kind],WORK_EN[work.kind])} · {work.brains_young_assets?.length||0} {t('ملفات وروابط','files & links')} · {t(work.published?'منشور':'مخفي',work.published?'Published':'Hidden')}</p><WorkShareControl workId={work.id} owner/></div><div className="row-actions"><button className="btn-outline" onClick={()=>setEdit(work)}>{t('تعديل','Edit')}</button><button className="btn-outline" disabled={toggle.isPending} onClick={()=>toggle.mutate(work)}>{work.published?<EyeOff size={18}/>:<Eye size={18}/>} {t(work.published?'إخفاء':'نشر',work.published?'Hide':'Publish')}</button><button className="btn-outline" disabled={remove.isPending} onClick={()=>{confirmSite(t('أرشفة هذا العمل فقط مع حفظ ملف الطفل والأعمال والملفات الأخرى؟','Archive only this work and preserve the child profile and other files?'),()=>remove.mutate(work.id));}}><Trash2 size={18}/>{t('حذف من العرض','Remove from display')}</button></div></article>)}</QueryState></section>;}
