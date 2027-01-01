import { useFormContext } from 'react-hook-form';
import type { SiteSettings,MembershipOption } from '@/types/cms';
import { useApp } from '@/contexts/AppContext';
export default function MembershipTypesEditor(){
 const {t}=useApp();const {watch,setValue}=useFormContext<SiteSettings>();const options=watch('membership_types')||[];
 const update=(index:number,patch:Partial<MembershipOption>)=>setValue('membership_types',options.map((o,i)=>i===index?{...o,...patch}:o),{shouldDirty:true});
 return <div><p>{t('أدخل الأنواع والرسوم والمزايا المعتمدة فقط. المزايا ليست صلاحيات إدارية؛ تبقى صلاحيات الإدارة في إدارة المستخدمين.','Enter approved types, fees and benefits only. Benefits do not grant administrative access; server roles are managed under user permissions.')}</p>
 {!options.length&&<p className="site-empty">{t('لا توجد أنواع عضوية معتمدة بعد. استخدم إضافة نوع، ثم احفظ الإعدادات لفتح طلبات الانضمام.','No approved membership types yet. Add a type and save settings to open applications.')}</p>}
 {options.map((option,index)=><section className="editor-panel" key={index}><div className="form-three">
 {(['value','ar','en'] as const).map(key=><label key={key}>{t(key==='value'?'رمز النوع':key==='ar'?'الاسم العربي':'الاسم الإنجليزي',key==='value'?'Type code':key==='ar'?'Arabic label':'English label')}<input value={option[key]} onChange={e=>update(index,{[key]:e.target.value})}/></label>)}
 <label>{t('الرسوم (د.ب)','Fee (BHD)')}<input type="number" min="0" step="0.001" value={option.fee??0} onChange={e=>update(index,{fee:Number(e.target.value)})}/></label>
 <label>{t('المدة بالأشهر','Duration in months')}<input type="number" min="1" max="120" value={option.duration_months??12} onChange={e=>update(index,{duration_months:Number(e.target.value)})}/></label>
 <label>{t('المزايا والخدمات المسموحة','Benefits & permitted services')}<textarea value={option.benefits||''} onChange={e=>update(index,{benefits:e.target.value})}/></label>
 </div><div className="row-actions"><button type="button" className="btn-outline" disabled={index===0} onClick={()=>{const next=[...options];[next[index-1],next[index]]=[next[index],next[index-1]];setValue('membership_types',next,{shouldDirty:true});}}>{t('نقل للأعلى','Move up')}</button><button type="button" className="btn-outline" disabled={index===options.length-1} onClick={()=>{const next=[...options];[next[index],next[index+1]]=[next[index+1],next[index]];setValue('membership_types',next,{shouldDirty:true});}}>{t('نقل للأسفل','Move down')}</button><button type="button" className="btn-outline" onClick={()=>setValue('membership_types',options.filter((_,i)=>i!==index),{shouldDirty:true})}>{t('إزالة النوع من الخيارات المستقبلية','Remove type from future options')}</button></div></section>)}
 <button type="button" className="btn-outline" onClick={()=>setValue('membership_types',[...options,{value:'',ar:'',en:'',fee:0,duration_months:12,benefits:''}],{shouldDirty:true})}>{t('إضافة نوع معتمد','Add approved type')}</button>
 </div>;
}
