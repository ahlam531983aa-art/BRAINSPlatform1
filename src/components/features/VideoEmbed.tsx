import VideoPlayer from '@/components/features/VideoPlayer';
interface Props {url:string;title:string}
export default function VideoEmbed({url,title}:Props){return <VideoPlayer url={url} title={title}/>;}
