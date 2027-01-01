import { useQuery } from '@tanstack/react-query';
import { checked,supabase } from '@/lib/api';
import type { CmsItem } from '@/types/cms';
interface Props {items:CmsItem[]}
export default function LibraryStatistics({items}:Props){const query=useQuery({queryKey:['cms','library-reads'],queryFn:async()=>checked(await supabase.from('brains_reading_stats').select('*')) as {item_id:string;open_count:number}[],refetchInterval:30000});return <section className="editor-panel"><h2>إحصائيات المكتبة الفعلية</h2><div className="report-stats"><article><strong>{items.length}</strong><p>إجمالي المصادر</p></article><article><strong>{items.filter(i=>i.status==='published').length}</strong><p>المصادر المنشورة</p></article><article><strong>{query.data?.reduce((sum,r)=>sum+r.open_count,0)||0}</strong><p>مرات فتح القارئ (ليست زوارًا فريدين)</p></article></div>{query.error&&<p className="site-error">{query.error.message}</p>}</section>;}
