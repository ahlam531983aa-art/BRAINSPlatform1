import { useApp } from '@/contexts/AppContext';
import { useCmsItems } from '@/hooks/useCms';
import ContentCard from '@/components/features/ContentCard';
import CollectionCover from '@/components/features/CollectionCover';
import QueryState from '@/components/features/QueryState';
export default function PublicJournal(){const {t}=useApp();const query=useCmsItems('publication');const issues=query.data?.filter(i=>i.category==='journal'&&(!i.file_url||i.metadata.pdf_authorized==='yes'))||[];
 return <main id="main-content" className="brains-site site-container collection-page"><CollectionCover section="journal"/><h1>{t('إصدارات المجلة العلمية','Scientific journal issues')}</h1><p>{t('تصفح أعداد المجلة واقرأها داخل الموقع دون أزرار تنزيل أو طباعة.','Browse journal issues and read them on the website without download or print controls.')}</p><QueryState loading={query.isLoading} error={query.error} empty={!issues.length}><div className="three-grid">{issues.map(issue=><section key={issue.id}><p className="young-honor">{t('العدد','Issue')} {issue.metadata.issue_number||'—'} · {issue.metadata.issue_date||issue.year}</p><ContentCard item={issue}/></section>)}</div></QueryState></main>;
}
