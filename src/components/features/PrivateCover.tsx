import PrivateImage from '@/components/features/PrivateImage';
interface Props {url:string;title:string}
export default function PrivateCover({url,title}:Props){return <PrivateImage src={url} alt={title} className="detail-cover"/>;}
