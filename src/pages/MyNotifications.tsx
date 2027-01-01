import { useQuery } from '@tanstack/react-query';
import { useApp } from '@/contexts/AppContext';
import { checked,supabase } from '@/lib/api';
import { useCmsMutation } from '@/hooks/useCms';
import QueryState from '@/components/features/QueryState';
interface Notice {id:string;title_ar:string;body:string;status:string}
export default function MyNotifications(){const {currentUser,t}=useApp();const query=useQuery({queryKey:['cms','my-notifications',currentUser?.id],queryFn:async()=>checked(await supabase.from('cms_notifications').select('id,title_ar,body,status').eq('recipient_id',currentUser!.id)) as Notice[],refetchInterval:3000});const read=useCmsMutation((id:string)=>Promise.resolve(supabase.rpc('cms_read_notification',{notification_id:id})).then(checked));return <main id="main-content" className="brains-site site-container collection-page"><h1>{t('إشعاراتي','My notifications')}</h1><QueryState loading={query.isLoading} error={query.error} empty={!query.data?.length}>{query.data?.map(n=><article className="editor-panel" key={n.id}><h2>{n.title_ar}</h2><p className="long-copy">{n.body}</p>{n.status==='unread'&&<button className="site-button secondary" disabled={read.isPending} onClick={()=>read.mutate(n.id)}>{t('تعليم كمقروء','Mark as read')}</button>}</article>)}</QueryState></main>;}
