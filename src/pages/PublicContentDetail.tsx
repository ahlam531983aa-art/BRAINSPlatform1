import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useEffect } from 'react';
import { checked,supabase } from '@/lib/api';
import type { CmsItem } from '@/types/cms';
import QueryState from '@/components/features/QueryState';
import ContentDetails from '@/components/features/ContentDetails';
import ReadingListControl from '@/components/features/ReadingListControl';
export default function PublicContentDetail(){const {id}=useParams();const query=useQuery({queryKey:['cms','detail',id],queryFn:async()=>checked(await supabase.from('cms_items').select('*').eq('id',id!).eq('status','published').maybeSingle()) as CmsItem|null,refetchInterval:30000});useEffect(()=>{if(query.data) document.title=`${query.data.title_ar} | BRAINS`;},[query.data]);return <main className="brains-site site-container collection-page" id="main-content"><QueryState loading={query.isLoading} error={query.error} empty={!query.data}>{query.data&&<><ContentDetails item={query.data}/>{query.data.kind==='publication'&&<ReadingListControl itemId={query.data.id}/>}</>}</QueryState></main>;}
