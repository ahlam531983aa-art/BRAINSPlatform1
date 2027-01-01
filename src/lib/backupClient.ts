import { checked,supabase,invokeServer } from '@/lib/api';
import { downloadBlob } from '@/lib/export';
export interface BackupArchive {id:string;path:string;kind:string;size:number;created_at:string}
export interface BackupSchedule {frequency:'hourly'|'daily'|'weekly';retention:number;enabled:boolean;last_run:string|null;last_error:string;next_run:string}
export interface BackupStatus {schedule:BackupSchedule|null;archives:BackupArchive[];scheduler_ready:boolean;endpoint:string}
export interface BackupPreview {version:number;date:string;backend:string;tables:Record<string,number>;files:number;bytes:number;preserved:string[]}
export async function uploadBackup(file:File,userId:string){if(!file.name.toLowerCase().endsWith('.zip')||file.size>256*1048576)throw new Error('ZIP ≤ 256MB');const path=`${userId}/uploads/${crypto.randomUUID()}.zip`;checked(await supabase.storage.from('brains-backups').upload(path,file,{contentType:'application/zip',upsert:false}));const preview=await invokeServer<BackupPreview>('brains-backup',{action:'preview',path});return {path,preview};}
export async function downloadArchive(path:string){const result=await invokeServer<{url:string}>('brains-backup',{action:'download',path});const response=await fetch(result.url);if(!response.ok)throw new Error('Unable to download backup');downloadBlob(`BRAINS-backup-${new Date().toISOString().slice(0,10)}.zip`,await response.blob());}
