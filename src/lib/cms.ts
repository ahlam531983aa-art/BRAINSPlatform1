import { checked,supabase } from '@/lib/api';
import { isRealContent } from '@/lib/contentStatus';
import { OFFICIAL_CONTACT } from '@/constants/official';
import { BRAND_ASSETS,BUNDLED_BRAND_ASSETS } from '@/constants/brandAssets';
import logo from '@/assets/brains-logo.jpeg';
import type { CmsItem,ContentKind,DbEvent,SiteSettings } from '@/types/cms';
const SETTINGS_DEFAULTS=Object.fromEntries(Object.entries(BRAND_ASSETS).filter(([,value])=>/^https:\/\//.test(value)));
export async function getSettings():Promise<SiteSettings>{
 const row=checked(await supabase.from('cms_settings').select('data').eq('id','site').maybeSingle()) as {data:SiteSettings}|null;
 const assets=Object.fromEntries(Object.entries({...BUNDLED_BRAND_ASSETS,logo_url:logo}).map(([key,url])=>[key,new URL(url,window.location.origin).href]));
 const defaults={...OFFICIAL_CONTACT,...SETTINGS_DEFAULTS,...assets,site_name_ar:'الجمعية البحرينية للباحثين والمخترعين',site_name_en:'Bahrain Society of Researchers and Inventors',hero_ar:'نحو مجتمع يقود البحث والابتكار',hero_en:'Towards a community leading research and innovation',hero_description_ar:'معًا نمكّن الباحثين ونحتضن الأفكار ونحوّل المعرفة إلى أثر.',hero_description_en:'Together we empower researchers, embrace ideas, and turn knowledge into impact.'};
 const data:SiteSettings={section_order:[],hidden_sections:[],membership_types:[],...defaults,...row?.data,home_video_mode:String(row?.data.home_video_mode||'intro')};
 // Editable fields reflect the same presentation fallback visible on the site; video source and visibility are never rewritten.
 for(const [key,value] of Object.entries(defaults))if(!data[key])data[key]=value;
 return data;
}
export async function saveSettings(patch:Partial<SiteSettings>){return checked(await supabase.rpc('brains_patch_settings',{patch}));}
export async function getItems(kind?:ContentKind,publicOnly=true):Promise<CmsItem[]>{
 let query=supabase.from('cms_items').select('*').order('sort_order').order('created_at',{ascending:false});
 if(kind)query=query.eq('kind',kind);if(publicOnly)query=query.eq('status','published');
 const rows=checked(await query) as CmsItem[];return publicOnly?rows.filter(isRealContent):rows;
}
export async function saveItem(item:Partial<CmsItem>){
 const {id,created_at:_created,updated_at:_updated,...payload}=item;
 if(item.kind==='publication')return checked(await supabase.rpc('brains_save_publication',{payload:{...payload,id}})) as CmsItem;
 const query=id?supabase.from('cms_items').update(payload).eq('id',id):supabase.from('cms_items').insert(payload);
 return checked(await query.select().single()) as CmsItem;
}
export async function deleteItem(id:string){const rows=checked(await supabase.from('cms_items').delete().eq('id',id).select('id'));if(!rows.length)throw new Error('لم يُحذف السجل؛ تحقق من الصلاحيات / Record not deleted; check permissions');}
export async function getEvents(publicOnly=true):Promise<DbEvent[]>{
 let query=supabase.from('events').select('*').order('date');if(publicOnly)query=query.eq('publication_status','published');
 const rows=checked(await query) as DbEvent[];return publicOnly?rows.filter(isRealContent):rows;
}
export async function saveEvent(event:Partial<DbEvent>){const {id,registered:_registered,...payload}=event;const query=id?supabase.from('events').update(payload).eq('id',id):supabase.from('events').insert(payload);return checked(await query.select().single()) as DbEvent;}
export async function deleteEvent(id:string){const rows=checked(await supabase.from('events').delete().eq('id',id).select('id'));if(!rows.length)throw new Error('السجل غير موجود أو لا توجد صلاحية / Record unavailable or permission denied');}
export const emptyItem=(kind:ContentKind):Partial<CmsItem>=>({kind,category:'',title_ar:'',title_en:'',description_ar:'',description_en:'',image_url:'',image_alt:'',file_url:'',external_url:'',year:null,status:'draft',sort_order:0,metadata:{}});
export const emptyEvent:Partial<DbEvent>={title_ar:'',title_en:'',description_ar:'',description_en:'',event_type:'seminar',status:'upcoming',publication_status:'draft',registration_open:false,date:null,end_date:null,time:'',location:'',capacity:100,fee:0,image_url:'',image_alt:'',gallery:[]};
