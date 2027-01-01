import { Link } from 'react-router-dom';
import { useCmsItems,useEvents } from '@/hooks/useCms';
import { useServerRole } from '@/hooks/useServerRole';
import { useApp } from '@/contexts/AppContext';
import { CONTENT_LABELS } from '@/constants/cms';
import type { ContentKind } from '@/types/cms';
import QueryState from '@/components/features/QueryState';
import OwnerMetrics from '@/components/features/OwnerMetrics';
import StatusSummary from '@/components/features/StatusSummary';
import { statusCounts } from '@/lib/contentStatus';
export default function CmsDashboard(){const {t}=useApp();const items=useCmsItems(undefined,false);const events=useEvents(false);const role=useServerRole();return <div><div className="admin-overview"><p>BRAINS / CMS</p><h1>{t('إدارة محتوى الجمعية','Manage society content')}</h1><p>{t('تنعكس العمليات بعد تأكيد الخادم مباشرة؛ تتزامن الأجهزة الأخرى بالاستعلام الدوري.','Changes appear after server confirmation; other devices synchronize through polling.')}</p><Link className="btn-outline" to="/">{t('معاينة الموقع العام','Preview public website')}</Link></div>{role.data==='owner'&&<OwnerMetrics/>}<QueryState loading={items.isLoading} error={items.error}><h2>{t('حالات المحتوى','Content status')}</h2><StatusSummary rows={items.data}/><h2>{t('حالات الفعاليات','Event status')}</h2><StatusSummary rows={events.data}/></QueryState><h2>{t('أقسام المحتوى','Content sections')}</h2><div className="admin-module-list">{(Object.keys(CONTENT_LABELS) as ContentKind[]).filter(kind=>role.data!=='events_manager'||['activity','news','media'].includes(kind)).map(kind=>{const counts=statusCounts(items.data?.filter(i=>i.kind===kind));return <Link key={kind} to={`/admin/content/${kind}`}><strong>{t(CONTENT_LABELS[kind].ar,CONTENT_LABELS[kind].en)}</strong><span>{counts.published} {t('منشور','published')} · {counts.hidden} {t('مخفي','hidden')} · {counts.draft} {t('مسودة','draft')}</span></Link>;})}</div></div>;}
