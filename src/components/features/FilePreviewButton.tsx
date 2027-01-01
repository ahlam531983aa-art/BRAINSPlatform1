import { useCallback,useRef,useState } from 'react';
import { BookOpen } from 'lucide-react';
import ReadOnlyFile from '@/components/features/ReadOnlyFile';
import ReaderDialog from '@/components/features/ReaderDialog';
import { supabase } from '@/lib/api';
import { toast } from 'sonner';
import { announceCmsChange } from '@/lib/cmsSync';
import { useApp } from '@/contexts/AppContext';
interface Props {url:string;title:string;mime?:string;publicCheck?:boolean;itemId?:string}
export default function FilePreviewButton({url,title,mime,publicCheck=true,itemId}:Props){const {t}=useApp();const [open,setOpen]=useState(false);const recorded=useRef(false);const ready=useCallback(()=>{if(!itemId||recorded.current)return;recorded.current=true;void supabase.rpc('brains_record_read',{item_id:itemId}).then(({error})=>{if(error)toast.error(error.message);else announceCmsChange();});},[itemId]);if(!url)return null;return <><button type="button" className="btn-outline" onClick={()=>{recorded.current=false;setOpen(true);}}><BookOpen size={18}/>{t('تصفح داخل الموقع','Read on this site')}</button>{open&&<ReaderDialog title={title} onClose={()=>setOpen(false)}><ReadOnlyFile url={url} title={title} mime={mime} publicCheck={publicCheck} onReady={ready}/></ReaderDialog>}</>;}
