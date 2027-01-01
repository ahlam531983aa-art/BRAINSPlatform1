import { useEffect } from 'react';
import { FormProvider,useForm } from 'react-hook-form';
import { useSiteSettings,useCmsMutation } from '@/hooks/useCms';
import { useServerRole } from '@/hooks/useServerRole';
import { saveSettings } from '@/lib/cms';
import { checked,supabase } from '@/lib/api';
import type { SiteSettings } from '@/types/cms';
import { useApp } from '@/contexts/AppContext';
import CmsField from '@/components/forms/CmsField';
import SettingsMediaField from '@/components/forms/SettingsMediaField';
import HomepageOrder from '@/components/forms/HomepageOrder';
import MembershipTypesEditor from '@/components/forms/MembershipTypesEditor';
import QueryState from '@/components/features/QueryState';
const TEXTS=[['hero_ar','العنوان الرئيسي عربي','Arabic hero title'],['hero_en','العنوان الرئيسي إنجليزي','English hero title'],['hero_description_ar','نص البانر عربي','Arabic hero description'],['hero_description_en','نص البانر إنجليزي','English hero description'],['about_ar','من نحن عربي','Arabic about text'],['about_en','من نحن إنجليزي','English about text'],['vision_ar','رؤيتنا عربي','Arabic vision'],['vision_en','رؤيتنا إنجليزي','English vision'],['mission_ar','رسالتنا عربي','Arabic mission'],['mission_en','رسالتنا إنجليزي','English mission']];
const CONTACTS=[['contact_email','البريد الرسمي المعتمد','Approved official email'],['contact_phone','الهاتف المعتمد','Approved phone'],['contact_address','العنوان المعتمد','Approved address'],['site_url','عنوان الموقع المنشور HTTPS — للتحقق من QR','Published site HTTPS URL — for QR verification'],['instagram','Instagram','Instagram'],['facebook','Facebook','Facebook'],['youtube','YouTube','YouTube'],['linkedin','LinkedIn','LinkedIn'],['x_url','X','X']];
const IMAGES=[['young_banner_image','بنر براعم الابتكار','Young Innovators banner'],['journey_exhibition_image','واجهة المعارض والفعاليات','Exhibitions & events cover'],['journey_workshop_image','واجهة ورش العمل','Workshops cover'],['journey_seminar_image','واجهة الندوات والبحث العلمي','Seminars & scientific research cover'],['publications_book_image','واجهة الكتب','Books cover'],['publications_research_image','واجهة البحوث','Research cover'],['publications_report_image','واجهة إصدارات الجمعية','Society publications cover']];
export default function CmsSettings(){
 const {t}=useApp();const query=useSiteSettings();const role=useServerRole();const owner=role.data==='owner';const form=useForm<SiteSettings>();
 const dirty=form.formState.isDirty;const dirtyFields=form.formState.dirtyFields;
 useEffect(()=>{if(query.data&&!dirty)form.reset(query.data);},[query.data,form,dirty]);
 const save=useCmsMutation(async(data:SiteSettings)=>{
  const patch=Object.fromEntries(Object.keys(dirtyFields).map(key=>[key,data[key]]));
  if(!owner){const allowed=[...TEXTS.map(v=>v[0]),'text_approval'];return saveSettings(Object.fromEntries(Object.entries(patch).filter(([key])=>allowed.includes(key))));}
  for(const key of ['site_url','instagram','facebook','youtube','linkedin','x_url'])if(data[key]&&!/^https:\/\//.test(String(data[key])))throw new Error(`${key}: ${t('أدخل رابط HTTPS صحيحًا','Enter a valid HTTPS URL')}`);
  const types=data.membership_types||[];if(types.some(o=>!o.value||!o.ar||!o.en||!Number.isFinite(o.fee??0)||(o.fee??0)<0||(o.duration_months??12)<1))throw new Error(t('راجع أنواع العضويات والرسوم والمدد','Check membership types, fees and durations'));
  if(new Set(types.map(o=>o.value)).size!==types.length)throw new Error(t('رموز أنواع العضويات يجب أن تكون غير مكررة','Membership type codes must be unique'));
  return saveSettings(patch);
 },()=>form.reset(form.getValues()));
 return <div><h1>{t('إعدادات الجمعية والصفحة الرئيسية','Society & homepage settings')}</h1>
 <p className="site-notice">{t('يحافظ الحفظ على النصوص والترتيب الحاليين إلا ما تعدله صراحة. الصور المرفقة مدمجة في هذا الإصدار؛ تغييرها من هنا يُحفظ في الخادم.','Saving preserves existing copy and order unless explicitly edited. The supplied images are included in this release; replacements made here are persisted on the server.')}</p>
 <QueryState loading={query.isLoading} error={query.error}><FormProvider {...form}><form onSubmit={form.handleSubmit(data=>save.mutate(data))} className="admin-form editor-panel">
 <h2>{t('الهوية والنصوص','Identity & copy')}</h2><div className="form-two">{TEXTS.map(([name,ar,en])=><CmsField key={name} name={name} label={t(ar,en)} multiline/>)}</div>
 <label>{t('اعتماد النصوص','Copy approval')}<select {...form.register('text_approval')}><option value="proposed">{t('مبدئية — تحتاج اعتماد','Proposed — requires approval')}</option><option value="approved">{t('معتمدة من الجمعية','Approved by the society')}</option></select></label>
 {owner&&<><h2>{t('الشعارات والبنرات','Logos & banners')}</h2>{[['logo_url','الشعار الرسمي','Official logo'],['hero_image','البانر الرئيسي','Hero banner'],['award_image','الجائزة الرسمية — عرض كامل دون قص','Official award — full uncropped view']].map(([name,ar,en])=><SettingsMediaField key={name} name={name} label={t(ar,en)} contain={name!=='hero_image'}/>)}
 <h2>{t('الترتيب وظهور الأقسام','Section order & visibility')}</h2><HomepageOrder/>
 <h2 id="membership-types">{t('أنواع العضويات ورسومها ومزاياها','Membership types, fees & benefits')}</h2><MembershipTypesEditor/>
 <h2>{t('التواصل وروابط الشبكات','Contact & social links')}</h2><div className="form-two">{CONTACTS.map(([name,ar,en])=><CmsField key={name} name={name} label={t(ar,en)}/>)}</div>
 <h2>{t('صور واجهات الأقسام','Section cover images')}</h2>{IMAGES.map(([name,ar,en])=><SettingsMediaField key={name} name={name} label={t(ar,en)} contain/>)}</>}
 <button className="btn-primary sticky-save" disabled={save.isPending}>{save.isPending?t('جاري الحفظ…','Saving…'):t('حفظ الإعدادات في قاعدة البيانات','Save settings to database')}</button>
 </form></FormProvider></QueryState></div>;
}
