import { useFormContext } from 'react-hook-form';
import { useQuery } from '@tanstack/react-query';
import { AlertCircle } from 'lucide-react';
import type { RecordField } from '@/constants/records';
import { OPTION_LABELS } from '@/constants/records';
import { fetchRecords } from '@/lib/records';
import { useApp } from '@/contexts/AppContext';
import MediaUpload from '@/components/forms/MediaUpload';
interface Props {field:RecordField;privateFile?:boolean}
export default function RecordFieldControl({field:f,privateFile=false}:Props){
 const {t}=useApp();const form=useFormContext();const id=`record-${f.key}`;
 const choices=useQuery({queryKey:['cms','relation',f.relation?.table],enabled:!!f.relation,queryFn:()=>fetchRecords(f.relation!.table)});
 const label=t(f.ar,f.en);const error=form.formState.errors[f.key];
 return <div><label htmlFor={id} className={f.type==='checkbox'?'checkbox-label':''}>{label}{f.required?' *':''}
 {f.relation?<select id={id} {...form.register(f.key)} disabled={choices.isLoading||!!choices.error}><option value="">{t('اختر سجلًا','Select a record')}</option>{choices.data?.map(row=><option key={String(row.id)} value={String(row.id)}>{String(row[f.relation!.label]||row.email||'')}{row.invoice_number?` · ${Number(row.amount).toLocaleString()} BHD`:''}</option>)}</select>:f.options?<select id={id} {...form.register(f.key)}>{f.options.map(option=><option key={option} value={option}>{OPTION_LABELS[option]?t(...OPTION_LABELS[option]):option}</option>)}</select>:f.type==='textarea'?<textarea id={id} {...form.register(f.key)}/>:<input id={id} type={f.type==='link'?'url':f.type||'text'} min={f.min} max={f.max} step={f.type==='number'?'any':undefined} {...form.register(f.key)}/>}
 </label>{error&&<span role="alert" className="field-error"><AlertCircle size={16}/>{String(error.message||t('راجع الحقل','Check this field'))}</span>}{choices.error&&<p className="field-error"><AlertCircle size={16}/>{choices.error.message}</p>}
 {f.type==='url'&&<MediaUpload privateFile={privateFile} accept={f.accept||(f.key==='file_url'?'application/pdf':'image/jpeg,image/png,image/webp')} label={t('رفع: ','Upload: ')+label} onUploaded={url=>form.setValue(f.key,url,{shouldDirty:true,shouldValidate:true})}/>}
 </div>;
}
