import { invokeServer } from '@/lib/api';
import { downloadArchive } from '@/lib/backupClient';
export async function exportCompleteBackup(onProgress:(value:string)=>void){onProgress('إنشاء نسخة كاملة / Creating complete archive…');const result=await invokeServer<{path:string;tables:number;files:number}>('brains-backup',{action:'create'});onProgress('تنزيل ZIP / Downloading ZIP…');await downloadArchive(result.path);return {tables:result.tables,files:result.files};}
