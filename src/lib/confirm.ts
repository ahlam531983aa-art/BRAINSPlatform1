export interface ConfirmationRequest { message:string; resolve:(answer:boolean)=>void }
export function confirmSite(message:string,onConfirm:()=>void){
 window.dispatchEvent(new CustomEvent<ConfirmationRequest>('brains:confirm',{detail:{message,resolve:answer=>{if(answer)onConfirm();}}}));
}
