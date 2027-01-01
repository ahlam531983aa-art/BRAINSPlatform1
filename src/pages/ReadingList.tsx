import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { checked,supabase } from '@/lib/api';
import { useApp } from '@/contexts/AppContext';
import type { CmsItem } from '@/types/cms';
import QueryState from '@/components/features/QueryState';
import ReadingListControl from '@/components/features/ReadingListControl';
interface Entry {item_id:string;favorite:boolean;reading:boolean;cms_items:CmsItem|null}
export default function ReadingList(){const {currentUser,t}=useApp();const query=useQuery({queryKey:['cms','reading-list',currentUser?.id],enabled:!!currentUser,queryFn:async()=>checked(await supabase.from('brains_reading_list').select('item_id,favorite,reading,cms_items(*)').eq('user_id',currentUser!.id).or('favorite.eq.true,reading.eq.true')) as unknown as Entry[]});return <main id="main-content" className="brains-site site-container collection-page"><h1>{t('مفضلة المكتبة وقائمة القراءة','Library favorites & reading list')}</h1><QueryState loading={query.isLoading} error={query.error} empty={!query.data?.length}>{query.data?.map(row=><article className="editor-panel" key={row.item_id}><h2>{row.cms_items?t(row.cms_items.title_ar,row.cms_items.title_en||row.cms_items.title_ar):t('المصدر غير متاح حاليًا','This item is currently unavailable')}</h2><p>{row.favorite&&t('مفضلة','Favorite')} {row.reading&&t(' · قائمة القراءة',' · Reading list')}</p>{row.cms_items&&<Link className="site-link" to={`/society/content/${row.item_id}`}>{t('فتح المصدر','Open item')}</Link>}<ReadingListControl itemId={row.item_id}/></article>)}</QueryState><Link to="/society/publications" className="site-link">{t('تصفح المكتبة','Browse library')}</Link></main>;}
