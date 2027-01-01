import { Sparkles } from 'lucide-react';
import { useApp } from '@/contexts/AppContext';
import { useSiteSettings } from '@/hooks/useCms';
import { safeUrl } from '@/lib/api';
import hero from '@/assets/young-banner-attached.png';
export default function YoungHero(){const {t,language}=useApp();const {data}=useSiteSettings();return <section className="young-banner">{language==='ar'&&<img src={safeUrl(String(data?.young_banner_image||''))||hero} alt={t('براعم الابتكار — عقول صغيرة تصنع مستقبلًا كبيرًا','BRAINS Young Innovators — small minds creating a big future')}/>}<div className={language==='ar'?'sr-only':'young-english-hero'}><span><Sparkles size={20}/> BRAINS YOUNG INNOVATORS</span><h1>{t('براعم الابتكار','Young Innovators')}</h1><h2>{t('عقول صغيرة... تصنع مستقبلًا كبيرًا','Small minds… creating a big future')}</h2><p>{t('مساحة لمواهب الأطفال وأعمالهم ومشروعاتهم ومشاركاتهم في مجتمع البحث والابتكار.','A space for children’s talents, projects and participation in research and innovation.')}</p></div></section>;}
