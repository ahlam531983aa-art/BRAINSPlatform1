import { Link,Outlet } from 'react-router-dom';
import { useEffect,useRef } from 'react';
import { useApp } from '@/contexts/AppContext';
export default function LegacyLayout(){
 const {t}=useApp();const archived=useRef<HTMLDivElement>(null);
 useEffect(()=>{archived.current?.setAttribute('inert','');},[]);
 const configured=Boolean(import.meta.env.VITE_SUPABASE_URL&&import.meta.env.VITE_SUPABASE_ANON_KEY);
 return <div><section className="site-notice m-4"><strong>{t('الأقسام السابقة محفوظة كمرجع للقراءة فقط','Original modules retained as a read-only reference')}</strong>
 <p>{t('الملفات والبيانات المحلية السابقة لم تُحذف. جميع المسارات التشغيلية تحول إلى الإدارة الدائمة؛ لا تنفذ صفحات المرجع عمليات حفظ محلية أو تعرض نجاحًا رسميًا.','Original files and local records are preserved. Operational routes use persistent administration; reference pages cannot perform local writes or claim official success.')}</p>
 <div className="row-actions"><Link className="btn-outline" to="/admin">{t('الإدارة الدائمة','Persistent administration')}</Link><Link className="btn-outline" to="/admin/backup">{t('تصدير السجلات الحالية والسابقة','Export current & legacy records')}</Link></div></section>
 {configured?<div ref={archived} aria-label={t('أرشيف مرجعي للقراءة فقط','Read-only reference archive')}><Outlet/></div>:<p className="site-notice m-4">{t('الملفات الأصلية تعتمد على متغيرات بناء قديمة غير موجودة في هذه النسخة؛ بقيت محفوظة في مصدر المشروع، والسجلات المحلية قابلة للتصدير من صفحة النسخ. الإدارة الدائمة متاحة ولا تعتمد على هذه المتغيرات.','Original reference files depend on legacy build variables missing from this remix. Their source is preserved, and browser records can be exported from the backup page. Persistent administration remains available without these legacy variables.')}</p>}
 </div>;
}
