import { useQuery } from '@tanstack/react-query';
import type { RecordField } from '@/constants/records';
import { fetchRecords } from '@/lib/records';
import { useApp } from '@/contexts/AppContext';
interface Props {field:RecordField;value:unknown}
export default function RelatedRecordLabel({field,value}:Props){const {t}=useApp();const query=useQuery({queryKey:['cms','relation',field.relation?.table],enabled:!!value,queryFn:()=>fetchRecords(field.relation!.table)});if(!value)return null;const row=query.data?.find(r=>r.id===value);return <p>{t(field.ar,field.en)}: {row?String(row[field.relation!.label]||''):t('سجل مرتبط — البيانات غير متاحة','Linked record — details unavailable')}</p>;}
