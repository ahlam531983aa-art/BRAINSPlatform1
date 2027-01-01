import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useApp } from '@/contexts/AppContext';
import { checked,supabase } from '@/lib/api';
import { fetchRecords } from '@/lib/records';
import { useOwnerStats } from '@/hooks/useOwnerStats';
import QueryState from '@/components/features/QueryState';
export default function CmsNotifications(){
 const {t,currentUser}=useApp();const stats=useOwnerStats();
 const prefs=useQuery({queryKey:['cms','preferences',currentUser?.id],queryFn:async()=>checked(await supabase.from('cms_preferences').select('data').eq('user_id',currentUser!.id).maybeSingle()) as {data:Record<string,boolean>}|null});
 const near=useQuery({queryKey:['cms','expiry-alerts'],queryFn:()=>fetchRecords('members'),refetchInterval:30000});
 const upcoming=(near.data||[]).filter(m=>{const expiry=String(m.membership_expiry||m.expiry_date||'');const days=(new Date(expiry).getTime()-Date.now())/86400000;return m.status==='active'&&days>=0&&days<=30;});
 const alerts=[{key:'membership_alerts',count:stats.data?.pending_members||0,ar:'طلبات عضوية تنتظر المراجعة',en:'Membership applications awaiting review',path:'/admin/members'},{key:'membership_alerts',count:upcoming.length,ar:'عضويات تنتهي خلال 30 يومًا',en:'Memberships expiring within 30 days',path:'/admin/records/cms_renewals'},{key:'task_alerts',count:stats.data?.overdue_tasks||0,ar:'مهام متأخرة عن الموعد',en:'Overdue tasks',path:'/admin/records/cms_tasks'},{key:'event_alerts',count:stats.data?.upcoming_events||0,ar:'فعاليات قادمة تحتاج متابعة',en:'Upcoming events to follow up',path:'/admin/events'},{key:'messages',count:stats.data?.unread_messages||0,ar:'رسائل تواصل غير مقروءة',en:'Unread contact messages',path:'/admin/messages'}].filter(a=>a.count>0&&prefs.data?.data[a.key]!==false);
 return <div><h1>{t('الإشعارات والتنبيهات','Notifications & alerts')}</h1><p className="site-notice">{t('تنبيهات محسوبة من السجلات الفعلية وتُحدّث كل 30 ثانية. لا توجد رسائل بريد أو دفع تلقائي إلى الهاتف دون إعداد خارجي.','Alerts are computed from actual records and refresh every 30 seconds. Email or phone push delivery requires external setup.')}</p>
 <QueryState loading={stats.isLoading||near.isLoading} error={stats.error||near.error} empty={!alerts.length}>{alerts.map(a=><article className="admin-content-row" key={a.path}><div><h2>{t(a.ar,a.en)}</h2><p>{a.count}</p></div><Link className="btn-outline" to={a.path}>{t('مراجعة','Review')}</Link></article>)}</QueryState>
 <Link className="btn-outline" to="/admin/records/cms_notifications">{t('إنشاء وإدارة إشعارات المستخدمين الداخلية','Create & manage internal user notifications')}</Link>
 </div>;
}
