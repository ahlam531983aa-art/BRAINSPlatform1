import { useApp } from '@/contexts/AppContext';
import { Link } from 'react-router-dom';
import { UserRound,Sparkles } from 'lucide-react';
import type { YoungChild } from '@/types/management';
import { safeUrl } from '@/lib/api';
interface Props {child:YoungChild}
export default function YoungCard({child}:Props){const {t,language}=useApp();return <Link to={`/society/young/${child.id}`} className={`young-card ${child.featured?'featured':''}`}>{child.image_url?<img src={safeUrl(child.image_url)} alt={child.name} loading="lazy"/>:<div className="young-avatar"><UserRound size={56}/></div>}<div><span className="young-honor"><Sparkles size={16}/>{child.honorary_title||t('من براعم BRAINS','A BRAINS Young Innovator')}</span><h2>{language==='ar'?child.name:child.name_en||child.name}</h2><p className="line-clamp-3">{child.bio}</p><span className="site-link">{t('اكتشف ملفي ومشروعاتي','Explore my profile and projects')}</span></div></Link>;}
