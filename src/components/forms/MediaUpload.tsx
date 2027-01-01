import { useApp } from '@/contexts/AppContext';
import PortfolioUpload from '@/components/forms/PortfolioUpload';
interface Props { onUploaded:(url:string)=>void; accept?:string; label?:string; privateFile?:boolean; disabled?:boolean }
export default function MediaUpload({onUploaded,accept='image/jpeg,image/png,image/webp',label,privateFile=false,disabled=false}:Props){const {t}=useApp();return <fieldset disabled={disabled}><PortfolioUpload multiple={false} accept={accept} label={label||t('رفع ملف دائم — 10MB','Upload permanent file — 10MB')} bucket={privateFile?'brains-private-files':accept==='application/pdf'?'brains-reading-files':'brains-files'} onUploaded={assets=>{const asset=assets[0];if(asset)onUploaded(asset.url);}}/></fieldset>;}
