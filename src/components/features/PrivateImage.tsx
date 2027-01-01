import { useReadingFile } from '@/hooks/useReadingFile';
import { safeUrl } from '@/lib/api';
import { useApp } from '@/contexts/AppContext';
interface Props {src:string;alt:string;className?:string}
export default function PrivateImage({src,alt,className}:Props){const {t}=useApp();const privateFile=/\/brains-(private-files|reading-files|portfolio-private|challenge-files)\//.test(src);const query=useReadingFile(src,privateFile);if(privateFile&&!query.url)return <span className={className}>{t(query.error?'الصورة الخاصة غير متاحة':'تحميل الصورة…',query.error?'Private image unavailable':'Loading image…')}</span>;return <img loading="lazy" src={safeUrl(query.url||src)} alt={alt} className={className}/>;}
