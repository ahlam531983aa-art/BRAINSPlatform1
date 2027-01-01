import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { filterYoung } from '@/lib/youngSearch';
import YoungSearch from '@/components/features/YoungSearch';
import { loadRows } from '@/lib/loadRows';
import type { YoungChild } from '@/types/management';
import { useSections } from '@/hooks/useSections';
import { useSiteSettings } from '@/hooks/useCms';
import { useApp } from '@/contexts/AppContext';
import QueryState from '@/components/features/QueryState';
import YoungHero from '@/components/features/YoungHero';
import YoungCard from '@/components/features/YoungCard';
import YoungGamesCard from '@/components/features/YoungGamesCard';
export default function PublicYoung(){const {t}=useApp();const [params]=useSearchParams();const settings=useSiteSettings();const sections=useSections();const query=useQuery({queryKey:['cms','young-public'],queryFn:()=>loadRows<YoungChild>('brains_young',{published:true,guardian_consent:true}),refetchInterval:30000});const section=sections.data?.find(s=>s.id==='young');const available=!section||section.visible&&!section.archived;const filtered=useMemo(()=>filterYoung(query.data||[],params),[query.data,params]);const position=Math.min(filtered.length,Math.max(0,Number(settings.data?.young_games_order)||0));return <main className="brains-site site-container collection-page" id="main-content"><QueryState loading={sections.isLoading} error={sections.error}>{available?<><YoungHero/><YoungSearch childrenData={query.data||[]} count={filtered.length}/><QueryState loading={query.isLoading} error={query.error}><div className="young-grid">{filtered.slice(0,position).map(child=><YoungCard key={child.id} child={child}/>)}<YoungGamesCard/>{filtered.slice(position).map(child=><YoungCard key={child.id} child={child}/>)}</div>{!query.isLoading&&!filtered.length&&<p className="site-empty">{t('لا توجد ملفات منشورة تطابق المرشحات؛ غيّر البحث أو امسح المرشحات.','No published profiles match the filters; change your search or clear filters.')}</p>}</QueryState></>:<p className="site-empty">{t('هذا القسم غير متاح حاليًا.','This section is currently unavailable.')}</p>}</QueryState></main>;}
