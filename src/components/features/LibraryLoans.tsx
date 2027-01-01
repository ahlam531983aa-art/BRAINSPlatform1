import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { checked,supabase } from '@/lib/api';
import { saveManaged } from '@/lib/management';
import { useCmsMutation } from '@/hooks/useCms';
import type { CmsItem } from '@/types/cms';
import LibraryLoanForm from '@/components/forms/LibraryLoanForm';
import QueryState from '@/components/features/QueryState';
interface Loan {id:string;item_id:string;borrower_name:string;due_date:string;returned_at:string|null}
interface Props {items:CmsItem[]}
export default function LibraryLoans({items}:Props){const [add,setAdd]=useState(false);const query=useQuery({queryKey:['cms','library-loans'],queryFn:async()=>checked(await supabase.from('brains_library_loans').select('*').order('created_at',{ascending:false})) as Loan[],refetchInterval:30000});const save=useCmsMutation((id:string)=>saveManaged('brains_library_loans',{id,returned_at:new Date().toISOString().slice(0,10)}));return <section><div className="editor-heading"><h2>الإعارة الرقمية</h2><button className="btn-outline" onClick={()=>setAdd(true)}>تسجيل إعارة</button></div><p className="muted-copy">سجل متابعة إداري للمصادر؛ لا يسمح بتنزيل الملفات ولا يغير نشرها.</p>{add&&<LibraryLoanForm items={items} onClose={()=>setAdd(false)}/>}<QueryState loading={query.isLoading} error={query.error} empty={!query.data?.length}>{query.data?.map(loan=><article className="admin-content-row" key={loan.id}><div><h3>{items.find(i=>i.id===loan.item_id)?.title_ar||'مصدر المكتبة'}</h3><p>{loan.borrower_name} · الاستحقاق {loan.due_date} · {loan.returned_at?'مُرجع':loan.due_date<new Date().toISOString().slice(0,10)?'متأخر':'نشط'}</p></div>{!loan.returned_at&&<button className="btn-outline" disabled={save.isPending} onClick={()=>save.mutate(loan.id)}>تسجيل الاستلام</button>}</article>)}</QueryState></section>;}
