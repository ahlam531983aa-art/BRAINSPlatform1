import { useEffect,useId,useRef } from 'react';
import type { ReactNode } from 'react';
import { X } from 'lucide-react';
import { useApp } from '@/contexts/AppContext';
interface Props {title:string;onClose:()=>void;children:ReactNode}
export default function ReaderDialog({title,onClose,children}:Props){const {t}=useApp();const dialog=useRef<HTMLDialogElement>(null);const labelId=useId();useEffect(()=>{const element=dialog.current;if(!element)return;const trigger=document.activeElement as HTMLElement|null;const overflow=document.documentElement.style.overflow;if(!element.open)element.showModal();document.documentElement.style.overflow='hidden';return()=>{if(element.open)element.close();document.documentElement.style.overflow=overflow;trigger?.focus();};},[]);return <dialog ref={dialog} className="reader-overlay reader-modal no-print" aria-labelledby={labelId} onCancel={e=>{e.preventDefault();onClose();}}><div className="reader-dialog"><div className="editor-heading"><h2 id={labelId}>{title}</h2><button type="button" autoFocus className="btn-outline" onClick={onClose}><X size={18}/>{t('إغلاق القارئ','Close reader')}</button></div>{children}</div></dialog>;}
