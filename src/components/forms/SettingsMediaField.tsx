import { useFormContext } from 'react-hook-form';
import type { SiteSettings } from '@/types/cms';
import CmsField from '@/components/forms/CmsField';
import MediaUpload from '@/components/forms/MediaUpload';
import { safeUrl } from '@/lib/api';
import { BUNDLED_BRAND_ASSETS } from '@/constants/brandAssets';
interface Props {name:string;label:string;contain?:boolean}
export default function SettingsMediaField({name,label,contain}:Props){const form=useFormContext<SiteSettings>();const value=String(form.watch(name)||'');const preview=safeUrl(value)||BUNDLED_BRAND_ASSETS[name];return <section><CmsField name={name} label={label} type="url"/>{preview&&<img src={preview} alt={label} className={contain?'h-56 w-full object-contain my-4':'h-36 w-full object-cover rounded-xl my-4'}/>}<MediaUpload label={label} onUploaded={url=>form.setValue(name,url,{shouldDirty:true,shouldValidate:true})}/></section>;}
