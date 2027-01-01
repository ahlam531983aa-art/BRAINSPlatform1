import { useApp } from '@/contexts/AppContext';
import ReadOnlyFile from '@/components/features/ReadOnlyFile';
import VideoEmbed from '@/components/features/VideoEmbed';
import { safeUrl } from '@/lib/api';
import type { YoungAsset } from '@/types/management';
interface Props {assets:YoungAsset[];title:string;kind:string;shareToken?:string}
export default function WorkAssetsView({assets,title,kind,shareToken}:Props){const {t}=useApp();return <div className="work-assets">{assets.map((asset,i)=><section key={asset.id||asset.url||i}><h2>{asset.label||title}</h2>{!asset.bucket&&!asset.mime_type?kind==='video'?<VideoEmbed url={asset.url} title={asset.label||title}/>:<a className="btn-outline" href={safeUrl(asset.url)} target="_blank" rel="noopener noreferrer">{kind==='game'?t('العب الآن','Play now'):t('استكشف المشروع','Explore project')}</a>:<ReadOnlyFile url={asset.url} title={asset.label||title} mime={asset.mime_type} shareToken={shareToken}/>}</section>)}</div>;}
