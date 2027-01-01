import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useApp } from '@/contexts/AppContext';
import { useCmsMutation } from '@/hooks/useCms';
import { saveManaged } from '@/lib/management';
import type { CmsItem } from '@/types/cms';
const schema=z.object({item_id:z.string().uuid('اختر المصدر'),borrower_name:z.string().min(2,'الاسم مطلوب'),borrower_email:z.union([z.string().email(),z.literal('')]),due_date:z.string().min(1,'التاريخ مطلوب')});
interface Props {items:CmsItem[];onClose:()=>void}
export default function LibraryLoanForm({items,onClose}:Props){const {currentUser}=useApp();const form=useForm<z.infer<typeof schema>>({resolver:zodResolver(schema),defaultValues:{item_id:'',borrower_name:'',borrower_email:'',due_date:''}});const save=useCmsMutation((v:z.infer<typeof schema>)=>saveManaged('brains_library_loans',{...v,user_id:currentUser!.id}),onClose);return <form className="admin-form editor-panel" onSubmit={form.handleSubmit(v=>save.mutate(v))}><label>المصدر<select {...form.register('item_id')}><option value="">اختر المصدر</option>{items.map(i=><option key={i.id} value={i.id}>{i.title_ar}</option>)}</select></label><label>اسم المستعير<input {...form.register('borrower_name')}/></label><label>البريد الإلكتروني (اختياري)<input type="email" {...form.register('borrower_email')}/></label><label>تاريخ الاستحقاق<input type="date" {...form.register('due_date')}/></label>{Object.keys(form.formState.errors).length>0&&<p className="field-error">راجع المصدر والاسم والتاريخ والبريد</p>}<div className="row-actions"><button className="btn-primary" disabled={save.isPending}>تسجيل الإعارة</button><button type="button" className="btn-outline" onClick={onClose}>إلغاء</button></div></form>;}
