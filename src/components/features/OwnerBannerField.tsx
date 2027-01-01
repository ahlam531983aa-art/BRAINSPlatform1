import { useApp } from '@/contexts/AppContext';
import { useSiteSettings,useCmsMutation } from '@/hooks/useCms';
import { checked,supabase,safeUrl } from '@/lib/api';
import MediaUpload from '@/components/forms/MediaUpload';
import { BUNDLED_BRAND_ASSETS } from '@/constants/brandAssets';
interface Props {name:'young_banner_image'|'publications_report_image';label:string}
export default function OwnerBannerField({name,label}:Props){const {t}=useApp();const query=useSiteSettings();const save=useCmsMutation((url:string)=>supabase.rpc('brains_update_banner',{key:name,url}).then(checked));return <details className="editor-panel"><summary>{label} — {t('تغيير الصورة','Change image')}</summary><img className="brand-preview" src={safeUrl(String(query.data?.[name]||''))||BUNDLED_BRAND_ASSETS[name]} alt={label}/><MediaUpload disabled={save.isPending||query.isLoading} label={t(`رفع واستبدال ${label}`,`Upload and replace ${label}`)} onUploaded={url=>save.mutate(url)}/><p className="muted-copy">{t('تُحفظ صورة البنر فور اكتمال الرفع والتأكيد من الخادم، وتظهر في الموقع والرئيسية.','The banner is saved after upload and server confirmation, then appears on the site.')} {save.isPending?t('جاري حفظ البنر…','Saving banner…'):''}</p></details>;}
