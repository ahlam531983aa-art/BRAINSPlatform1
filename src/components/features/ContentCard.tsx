import { Link } from 'react-router-dom';
import { FileText, UserRound } from 'lucide-react';
import type { CmsItem } from '@/types/cms';
import { useApp } from '@/contexts/AppContext';
import { safeUrl } from '@/lib/api';
import FilePreviewButton from '@/components/features/FilePreviewButton';
import PrivateImage from '@/components/features/PrivateImage';
interface Props { item:CmsItem }
export default function ContentCard({item}:Props){const {t}=useApp();return <article className="content-card">{item.image_url?<PrivateImage src={item.image_url} alt={item.image_alt||item.title_ar}/>:<div className="content-image-empty">{item.kind==='person'?<UserRound size={44}/>:<FileText size={44}/>}</div>}<div><h2>{t(item.title_ar,item.title_en||item.title_ar)}</h2>{item.year&&<span className="content-year">{item.year}</span>}<p>{item.metadata.author||item.metadata.position||item.metadata.head}</p><p className="line-clamp-3">{t(item.description_ar,item.description_en||item.description_ar)}</p>{item.kind==='publication'&&item.file_url&&item.metadata.pdf_authorized==='yes'&&<FilePreviewButton url={item.file_url} title={t(item.title_ar,item.title_en||item.title_ar)} mime={item.metadata.file_mime} itemId={item.id}/>}<Link to={`/society/content/${item.id}`} className="site-link">{t('عرض التفاصيل','View details')}</Link></div></article>;}
