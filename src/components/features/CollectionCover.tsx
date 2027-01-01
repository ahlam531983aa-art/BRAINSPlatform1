import { useSiteSettings } from '@/hooks/useCms';
import { safeUrl } from '@/lib/api';
import { BRAND_ASSETS } from '@/constants/brandAssets';
import { useApp } from '@/contexts/AppContext';
interface Props { section:string }
export default function CollectionCover({section}:Props){
 const {t}=useApp();const {data}=useSiteSettings();
 const key=section==='events'||section==='activities'?'journey_exhibition_image':section==='researchers'||section==='research'?'publications_research_image':section==='report'||section==='journal'||section==='publications'?'publications_report_image':'publications_book_image';
 return <img className="section-cover" loading="lazy" src={safeUrl(String(data?.[key]||''))||BRAND_ASSETS[key]} alt={t('واجهة توضيحية للقسم وليست توثيقًا لفعالية أو بحث','Illustrative section cover, not documentation of an event or research paper')}/>;
}
