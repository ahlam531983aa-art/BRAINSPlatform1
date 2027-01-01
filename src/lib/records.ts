import { checked,supabase } from '@/lib/api';
export async function fetchRecords(table:string,columns='*'):Promise<Record<string,unknown>[]>{
 const rows:Record<string,unknown>[]=[];
 for(let offset=0;;offset+=500){const batch=checked(await supabase.from(table).select(columns).order('id').range(offset,offset+499)) as unknown as Record<string,unknown>[];rows.push(...batch);if(batch.length<500)break;}
 return rows;
}
