import { checked,supabase } from '@/lib/api';
import { createUploadJob,uploadStorageJob } from '@/lib/storageUpload';
import type { YoungAsset } from '@/types/management';
export const PORTFOLIO_ACCEPT='image/jpeg,image/png,image/webp,application/pdf,video/mp4,video/webm,application/zip,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.openxmlformats-officedocument.presentationml.presentation,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
export async function uploadPortfolioFile(file:File,uid:string):Promise<YoungAsset>{
 return uploadStorageJob(createUploadJob(file,uid),()=>undefined);
}
