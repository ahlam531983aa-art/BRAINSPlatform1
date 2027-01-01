import { useState,useEffect } from 'react';
import { confirmSite } from '@/lib/confirm';
import StatusSummary from '@/components/features/StatusSummary';
import { useParams,useSearchParams } from 'react-router-dom';
import { Plus,Edit,Trash2,Eye,EyeOff } from 'lucide-react';
import { useCmsItems,useCmsMutation } from '@/hooks/useCms';
import { saveItem,deleteItem,emptyItem } from '@/lib/cms';
import { useApp } from '@/contexts/AppContext';
import { CONTENT_LABELS,STATUSES } from '@/constants/cms';
import type { CmsItem,ContentKind } from '@/types/cms';
import ContentForm from '@/components/forms/ContentForm';
import QueryState from '@/components/features/QueryState';
import CommitteeLinks from '@/components/features/CommitteeLinks';
import NotFound from '@/pages/NotFound';
import { useResourceAccess } from '@/hooks/useResourceAccess';
export default function CmsContentManager(){
 const {kind='news'}=useParams();const [params]=useSearchParams();const category=params.get('category')||'';
 const k=(kind in CONTENT_LABELS?kind:'news') as ContentKind;const {t}=useApp();const query=useCmsItems(k,false);
 const [edit,setEdit]=useState<Partial<CmsItem>|null>(null);const [search,setSearch]=useState('');const [filter,setFilter]=useState('all');const [links,setLinks]=useState<CmsItem|null>(null);
 useEffect(()=>{setEdit(null);setLinks(null);setSearch('');setFilter('all');},[k,category]);
 const access=useResourceAccess('cms_items');const remove=useCmsMutation(deleteItem);const update=useCmsMutation(saveItem);
 if(!(kind in CONTENT_LABELS))return <NotFound/>;
 const items=(query.data||[]).filter(i=>(!category||i.category===category)&&(filter==='all'||i.status===filter)&&`${i.title_ar} ${i.title_en}`.toLowerCase().includes(search.toLowerCase()));
 const label=(state:string)=>{const value=STATUSES.find(s=>s.value===state);return value?t(value.ar,value.en):'';};
 return <div key={k}><div className="editor-heading"><div><h1>{t(CONTENT_LABELS[k].ar,CONTENT_LABELS[k].en)}</h1><p>{t('مسودة، منشور، مخفي أو مؤرشف. الإخفاء يحفظ السجل، والحذف نهائي بعد التأكيد.','Draft, published, hidden or archived. Hiding retains the record; deletion is permanent after confirmation.')}</p></div>{access.can('insert')&&<button className="btn-primary" onClick={()=>setEdit({...emptyItem(k),category})}><Plus size={18}/>{t('إضافة','Add')}</button>}</div>
 <StatusSummary rows={query.data?.filter(i=>!category||i.category===category)}/><div className="collection-filters"><label>{t('بحث','Search')}<input value={search} onChange={e=>setSearch(e.target.value)}/></label><label>{t('حالة النشر','Status')}<select value={filter} onChange={e=>setFilter(e.target.value)}><option value="all">{t('الكل','All')}</option>{STATUSES.map(s=><option key={s.value} value={s.value}>{t(s.ar,s.en)}</option>)}</select></label></div>
 {edit&&<ContentForm key={`${k}-${edit.id||'new'}`} kind={k} initial={edit} onClose={()=>setEdit(null)}/>}
 <QueryState loading={query.isLoading} error={query.error} empty={!items.length}><div className="admin-module-list">{items.map(item=><article className="admin-content-row" key={item.id}><div><h2>{t(item.title_ar,item.title_en||item.title_ar)}</h2><p><span className="status-chip">{label(item.status)}</span> · {t('الترتيب','Order')} {item.sort_order}</p></div><div className="row-actions">
 {access.can('update')&&<button aria-label={t('تعديل','Edit')} className="btn-outline icon-button" onClick={()=>setEdit(item)}><Edit size={18}/></button>}
 {access.can('update')&&<button aria-label={t('إخفاء / إظهار','Hide / show')} className="btn-outline icon-button" disabled={update.isPending} onClick={()=>update.mutate({id:item.id,status:item.status==='hidden'?'published':'hidden'})}>{item.status==='hidden'?<Eye size={18}/>:<EyeOff size={18}/>}</button>}
 {k==='committee'&&access.can('update')&&<button className="btn-outline" onClick={()=>setLinks(item)}>{t('ربط الأعضاء','Link members')}</button>}
 {access.can('delete')&&<button aria-label={t('حذف','Delete')} className="btn-danger icon-button" disabled={remove.isPending} onClick={()=>{confirmSite(t('حذف السجل نهائيًا؟','Permanently delete this record?'),()=>remove.mutate(item.id));}}><Trash2 size={18}/></button>}
 </div></article>)}</div></QueryState>{links&&<CommitteeLinks committee={links} onClose={()=>setLinks(null)}/>}</div>;
}
