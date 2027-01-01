import { useState } from 'react';
import { toast } from 'sonner';
import { createUploadJob, uploadStorageJob, type UploadJob } from '@/lib/storageUpload';
import type { YoungAsset } from '@/types/management';
export interface UploadItem {job:UploadJob;progress:number;status:'waiting'|'uploading'|'done'|'failed';error:string}
export function useUploadQueue(uid:string|undefined,bucket:string,onUploaded:(assets:YoungAsset[])=>void,catalog=true){
 const [items,setItems]=useState<UploadItem[]>([]);const [busy,setBusy]=useState(false);
 const update=(id:string,patch:Partial<UploadItem>)=>setItems(rows=>rows.map(row=>row.job.id===id?{...row,...patch}:row));
 async function run(rows:UploadItem[]){setBusy(true);for(const row of rows){update(row.job.id,{status:'uploading',error:''});try{const asset=await uploadStorageJob(row.job,value=>update(row.job.id,{progress:value}),catalog);onUploaded([asset]);update(row.job.id,{status:'done',progress:100});toast.success(`تم رفع ${row.job.file.name}؛ احفظ النموذج لربطه`);}catch(error){const message=error instanceof Error?error.message:'فشل الرفع';update(row.job.id,{status:'failed',error:message});toast.error(message);}}setBusy(false);}
 function add(files:FileList|null){if(!uid||!files||busy)return;const added:UploadItem[]=[];for(const file of Array.from(files)){try{added.push({job:createUploadJob(file,uid,bucket),progress:0,status:'waiting',error:''});}catch(error){toast.error(error instanceof Error?error.message:'الملف غير صالح');}}setItems(rows=>[...rows,...added]);void run(added);}
 return {items,busy,add,retry:(id:string)=>{const row=items.find(i=>i.job.id===id);if(row&&!busy)void run([row]);}};
}
