import { toast } from 'sonner';
export async function exportExcel(name:string,rows:Record<string,unknown>[]){
 const XLSX=await import('xlsx');
 const clean=rows.map(row=>Object.fromEntries(Object.entries(row).map(([key,value])=>[key,typeof value==='string'&&/^[=+\-@]/.test(value)?`'${value}`:value])));
 const workbook=XLSX.utils.book_new();const sheet=XLSX.utils.json_to_sheet(clean);
 sheet['!cols']=Object.keys(rows[0]||{}).map(()=>({wch:28}));
 XLSX.utils.book_append_sheet(workbook,sheet,'BRAINS');XLSX.writeFile(workbook,`${name}.xlsx`);
 toast.success('تم إنشاء ملف Excel من السجلات المحمّلة / Excel generated from loaded records');
}
export function printReport(){window.print();}
