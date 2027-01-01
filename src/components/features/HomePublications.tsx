import { useApp } from '@/contexts/AppContext';
import { useCmsItems } from '@/hooks/useCms';
import { usePublishedResearch } from '@/hooks/usePublishedResearch';
import { useSections } from '@/hooks/useSections';
import ContentCard from '@/components/features/ContentCard';
import ResearchCard from '@/components/features/ResearchCard';
import HomePublicationGroup from '@/components/features/HomePublicationGroup';
import SectionHeading from '@/components/features/SectionHeading';
import QueryState from '@/components/features/QueryState';
export default function HomePublications() {
  const { t } = useApp();
  const items = useCmsItems('publication');
  const research = usePublishedResearch();
  const sections = useSections();
  const visible = (path: string) => !sections.data?.some(row => row.path === path && (!row.visible || row.archived));
  const rows = (items.data || []).filter(row => !row.file_url || row.metadata.pdf_authorized === 'yes');
  const books = rows.filter(row => !['research', 'report'].includes(row.category));
  const papers = rows.filter(row => row.category === 'research');
  const reports = rows.filter(row => row.category === 'report');
  const publishedResearch = (research.data || []).filter(row => !row.file_url || row.pdf_authorized);
  return <section id="publications" className="site-container home-section home-publications">
    <SectionHeading title={t('المكتبة والبحوث وإصدارات الجمعية', 'Library, research & society publications')} subtitle={t('المصادر العلمية المنشورة — افتح الملف واقرأه داخل الموقع.', 'Published scientific sources — open and read files within the site.')}/>
    <QueryState loading={items.isLoading} error={items.error}>
      {visible('/society/publications?category=book') && <HomePublicationGroup id="library" title={t('المكتبة الرقمية', 'Digital library')} description={t('كتب ومجلات ووثائق علمية من فهرس الجمعية.', 'Books, journals and scientific documents from the society catalog.')} href="/society/publications" count={books.length}>
        {books.slice(0, 3).map(item => <ContentCard key={item.id} item={item}/>)}
      </HomePublicationGroup>}
      {visible('/society/research') && visible('/society/publications?category=research') && <HomePublicationGroup id="research" title={t('البحوث العلمية', 'Scientific research')} description={t('بحوث المكتبة وسجلات الأبحاث المعتمدة في مكان واحد.', 'Approved library papers and research records in one place.')} href="/society/research" count={papers.length + publishedResearch.length}>
        {papers.slice(0, 3).map(item => <ContentCard key={item.id} item={item}/>)}
        {publishedResearch.slice(0, Math.max(0, 3 - papers.length)).map(row => <ResearchCard key={row.id} research={row}/>)}
      </HomePublicationGroup>}
      {visible('/society/research') && <QueryState loading={research.isLoading} error={research.error}/>}
      {visible('/society/publications?category=report') && <HomePublicationGroup id="reports" title={t('إصدارات الجمعية', 'Society publications')} description={t('إصدارات وتقارير الجمعية المتاحة للقراءة.', 'Society publications and reports available to read.')} href="/society/publications?category=report" count={reports.length}>
        {reports.slice(0, 3).map(item => <ContentCard key={item.id} item={item}/>)}
      </HomePublicationGroup>}
    </QueryState>
  </section>;
}
