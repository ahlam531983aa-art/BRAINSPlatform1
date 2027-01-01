import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';
import { useApp } from '@/contexts/AppContext';
import { getMediaLink } from '@/lib/privateMedia';
import { safeUrl } from '@/lib/api';
interface Props {url:string;label:string}
export default function RecordDocumentLink({url,label}:Props){
 const {t}=useApp();const [signed,setSigned]=useState('');const privateFile=url.includes('/brains-private-files/');
 const open=useMutation({mutationFn:()=>getMediaLink(url),onSuccess:setSigned,onError:(error:Error)=>toast.error(error.message)});
 if(!url)return null;
 if(!privateFile||signed)return <a className="btn-outline" href={safeUrl(signed||url)} target="_blank" rel="noopener noreferrer">{t('فتح: ','Open: ')}{label}</a>;
 return <button className="btn-outline" disabled={open.isPending} onClick={()=>open.mutate()}>{t('إنشاء رابط مؤقت: ','Generate temporary link: ')}{label}</button>;
}
