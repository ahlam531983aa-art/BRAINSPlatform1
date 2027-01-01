import { useEffect } from 'react';
import { toast } from 'sonner';
export default function UploadFormGuard(){
 useEffect(()=>{const guard=(event:Event)=>{const form=event.target;if(form instanceof HTMLFormElement&&form.querySelector('[data-upload-busy="true"]')){event.preventDefault();event.stopImmediatePropagation();toast.error('انتظر اكتمال رفع الملف قبل حفظ النموذج');}};document.addEventListener('submit',guard,true);return()=>document.removeEventListener('submit',guard,true);},[]);
 return null;
}
