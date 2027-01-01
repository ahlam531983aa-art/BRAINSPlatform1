import { useApp } from '@/contexts/AppContext';
import { Eye,EyeOff } from 'lucide-react';
import { useSections } from '@/hooks/useSections';
import { useCmsMutation } from '@/hooks/useCms';
import { saveManaged } from '@/lib/management';
interface Props {id:string}
export default function SectionVisibility({id}:Props){const {t}=useApp();const sections=useSections();const section=sections.data?.find(s=>s.id===id);const save=useCmsMutation(()=>saveManaged('brains_sections',{id,visible:!(section?.visible&&!section.archived),archived:false,...(['board','credits','young'].includes(id)?{on_home:true,...(id==='credits'?{in_menu:true}:{})}:{})}));return <div className="section-visibility"><p>{t('ظهور القسم للزوار: ','Public section visibility: ')}<strong>{t(section?.visible&&!section.archived?'ظاهر':'مخفي',section?.visible&&!section.archived?'Visible':'Hidden')}</strong></p><button className="btn-outline" disabled={!section||save.isPending} onClick={()=>save.mutate()}>{section?.visible&&!section.archived?<EyeOff size={18}/>:<Eye size={18}/>} {t(section?.visible&&!section.archived?'إخفاء القسم بالكامل':'إظهار القسم بالكامل',section?.visible&&!section.archived?'Hide entire section':'Show entire section')}</button></div>;}
