import { useApp } from '@/contexts/AppContext';
import { WORK_EN } from '@/constants/workLabels';
import { Link } from 'react-router-dom';
import { BookOpen,Sparkles } from 'lucide-react';
import { safeUrl } from '@/lib/api';
import { WORK_LABELS } from '@/lib/management';
import type { YoungWork } from '@/types/management';
interface Props {work:YoungWork}
export default function YoungWorkCard({work}:Props){const {t,language}=useApp();return <article className="content-card young-work-card">{work.cover_url?<img src={safeUrl(work.cover_url)} alt={work.title} loading="lazy"/>:<div className="content-image-empty"><BookOpen size={40}/></div>}<div><span className="young-honor">{work.featured&&<Sparkles size={16}/>} {t(WORK_LABELS[work.kind],WORK_EN[work.kind])}</span><h2>{work.title}</h2><p className="line-clamp-3">{work.description}</p>{work.work_date&&<p>{new Date(`${work.work_date}T12:00:00`).toLocaleDateString(language==='ar'?'ar-BH':'en-BH')}</p>}<Link className="site-link" to={`/society/young/${work.child_id}/work/${work.id}`}>{['story','book'].includes(work.kind)?t('اقرأ داخل الموقع','Read on this site'):work.kind==='game'?t('افتح اللعبة','Open game'):work.kind==='video'?t('شاهد الفيديو','Watch video'):t('اكتشف العمل','Explore work')}</Link></div></article>;}
