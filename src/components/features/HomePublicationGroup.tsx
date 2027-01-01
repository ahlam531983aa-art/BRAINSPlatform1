import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpLeft } from 'lucide-react';
import { useApp } from '@/contexts/AppContext';
interface Props { id: string; title: string; description: string; href: string; count: number; children: ReactNode }
export default function HomePublicationGroup({ id, title, description, href, count, children }: Props) {
  const { t } = useApp();
  return <section className={`publication-lane publication-lane-${id}`} aria-labelledby={`publication-${id}-title`}>
    <div className="publication-lane-heading"><div><span className="publication-lane-count">{count} {t('مصدر منشور', 'published sources')}</span>
      <h3 id={`publication-${id}-title`}>{title}</h3><p>{description}</p></div>
      <Link className="site-button secondary" to={href}>{t('تصفح القسم', 'Browse section')}<ArrowUpLeft size={18}/></Link>
    </div>
    {count ? <div className="publication-source-grid">{children}</div> : <p className="publication-empty">{t('تظهر الملفات هنا بعد حفظها كمنشورة وتصريح نشرها.', 'Files appear here once saved as published and authorized for publication.')}</p>}
  </section>;
}
