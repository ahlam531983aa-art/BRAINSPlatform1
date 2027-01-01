import { useEffect } from 'react';
import { usePublishedResearch } from '@/hooks/usePublishedResearch';
import { useCmsItems } from '@/hooks/useCms';
import { useApp } from '@/contexts/AppContext';
import QueryState from '@/components/features/QueryState';
import ResearchCard from '@/components/features/ResearchCard';
import ContentCard from '@/components/features/ContentCard';
import CollectionCover from '@/components/features/CollectionCover';
export default function PublicResearch(){
 const {t}=useApp();useEffect(()=>{document.title=t('البحوث العلمية | BRAINS','Scientific research | BRAINS');},[t]);const query=usePublishedResearch();const library=useCmsItems('publication');
 const papers=(library.data||[]).filter(row=>row.category==='research'&&(!row.file_url||row.metadata.pdf_authorized==='yes'));
 return <main id="main-content" className="brains-site site-container collection-page"><CollectionCover section="research"/><h1>{t('البحوث العلمية','Scientific research')}</h1><p>{t('بحوث المكتبة وسجلات الأبحاث المعتمدة، للقراءة داخل الموقع.','Approved library papers and research records, for reading on this site.')}</p>
 <QueryState loading={query.isLoading||library.isLoading} error={query.error||library.error} empty={!query.data?.length&&!papers.length}><div className="three-grid">{papers.map(item=><ContentCard key={item.id} item={item}/>)}{query.data?.map(row=><ResearchCard key={row.id} research={row}/>)}</div></QueryState></main>;
}
