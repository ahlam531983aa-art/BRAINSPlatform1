import { checked,supabase } from '@/lib/api';
import type { GuardianConsent } from '@/types/consent';
export async function getGuardianConsents(childId:string):Promise<GuardianConsent[]>{return checked(await supabase.from('brains_guardian_consents').select('id,child_id,guardian_name,agreed_on,scopes,granted,document_path,notes,created_at').eq('child_id',childId).order('created_at',{ascending:false}).order('id',{ascending:false})) as GuardianConsent[];}
export async function uploadConsent(file:File,userId:string){
 const extensions:Record<string,string>={'application/pdf':'pdf','image/jpeg':'jpg','image/png':'png','image/webp':'webp'};
 if(!extensions[file.type]||file.size>10*1024*1024)throw new Error('اختر PDF أو صورة JPEG/PNG/WebP بحجم لا يتجاوز 10MB');
 const path=`${userId}/${crypto.randomUUID()}.${extensions[file.type]}`;
 checked(await supabase.storage.from('brains-consent-files').upload(path,file,{contentType:file.type,upsert:false}));return path;
}
export async function consentDocumentUrl(path:string){return checked(await supabase.storage.from('brains-consent-files').createSignedUrl(path,180)).signedUrl;}
