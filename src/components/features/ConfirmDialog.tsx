import { useEffect,useRef,useState } from 'react';
import type { ConfirmationRequest } from '@/lib/confirm';
import { useApp } from '@/contexts/AppContext';
export default function ConfirmDialog(){
 const {t}=useApp();const [request,setRequest]=useState<ConfirmationRequest|null>(null);const queue=useRef<ConfirmationRequest[]>([]);const active=useRef(false);const dialog=useRef<HTMLDialogElement>(null);
 const answer=(value:boolean)=>{request?.resolve(value);const next=queue.current.shift()||null;active.current=!!next;setRequest(next);};
 useEffect(()=>{const listener=(event:Event)=>{const detail=(event as CustomEvent<ConfirmationRequest>).detail;if(active.current)queue.current.push(detail);else{active.current=true;setRequest(detail);}};window.addEventListener('brains:confirm',listener);return()=>window.removeEventListener('brains:confirm',listener);},[]);
 useEffect(()=>{if(request&&!dialog.current?.open)dialog.current?.showModal();},[request]);
 if(!request)return null;
 return <dialog ref={dialog} className="site-confirm" aria-labelledby="confirm-title" onCancel={e=>{e.preventDefault();answer(false);}}><h2 id="confirm-title">{t('تأكيد الإجراء','Confirm action')}</h2><p>{request.message}</p><div className="row-actions"><button autoFocus className="btn-outline" onClick={()=>answer(false)}>{t('إلغاء','Cancel')}</button><button className="btn-primary" onClick={()=>answer(true)}>{t('تأكيد','Confirm')}</button></div></dialog>;
}
