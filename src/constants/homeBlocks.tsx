import { useMemo } from 'react';
import { useSiteSettings } from '@/hooks/useCms';
import type { SiteSection } from '@/types/management';
import HomeAbout from '@/components/features/HomeAbout';
import HomeEvents from '@/components/features/HomeEvents';
import HomeAwards from '@/components/features/HomeAwards';
import HomePeople from '@/components/features/HomePeople';
import HomeHighlights from '@/components/features/HomeHighlights';
import HomeYoung from '@/components/features/HomeYoung';
import PublicPeopleSection from '@/components/features/PublicPeopleSection';
import HomePublications from '@/components/features/HomePublications';
export const HOME_BLOCKS={about:<HomeAbout/>,events:<HomeEvents/>,awards:<HomeAwards/>,people:<HomePeople/>,journey:<HomeHighlights kind="journey"/>,publications:<HomePublications/>,young:<HomeYoung/>,board:<PublicPeopleSection group="board"/>};
const LABELS:Record<string,[string,string,string]>={about:['من نحن','About us','/society/about'],events:['الفعاليات والأنشطة','Events & activities','/society/events'],awards:['الجوائز والمكرمون','Awards','/society/awards'],people:['الأعضاء الشرفيون والفخريون','Honorary members','/society/people'],journey:['محطات المسيرة','Our journey','/society/activities'],publications:['الإنتاج العلمي','Scientific production','/society/publications'],young:['براعم الابتكار','Young Innovators','/society/young'],board:['أعضاء مجلس الإدارة','Board of directors','/society/board'],credits:['إعداد وبرمجة','Development credits','/society/credits'],join:['انضم للجمعية','Join BRAINS','/membership-registration']};
export function useHomeCatalog(){const {data}=useSiteSettings();return useMemo(()=>{const order=[...new Set([...(data?.section_order||Object.keys(HOME_BLOCKS)),...Object.keys(HOME_BLOCKS),'join','credits'])];return order.map((id,index)=>({id,title_ar:LABELS[id]?.[0]||id,title_en:LABELS[id]?.[1]||id,path:LABELS[id]?.[2]||'',source:'home',sort_order:index,visible:!['board','credits'].includes(id)&&!(data?.hidden_sections||[]).includes(id),in_menu:['about','events','publications','young','credits'].includes(id),on_home:id in HOME_BLOCKS||id==='credits',archived:false,body:'',image_url:''}) as SiteSection);},[data]);}
