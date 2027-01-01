import { useLocation } from 'react-router-dom';
import type { ReactNode } from 'react';
import SiteHeader from '@/components/layout/SiteHeader';
import SiteFooter from '@/components/layout/SiteFooter';
import SectionAccess from '@/components/features/SectionAccess';
import CmsLiveSync from '@/components/features/CmsLiveSync';
import SiteBrandSync from '@/components/features/SiteBrandSync';
import VisitTracker from '@/components/features/VisitTracker';
import PageMetadata from '@/components/features/PageMetadata';
interface Props {children:ReactNode}
export default function SiteChrome({children}:Props){const {pathname}=useLocation();const publicPage=pathname==='/'||pathname.startsWith('/society/')||pathname.startsWith('/verify/')||['/event-registration','/membership-registration','/contact','/search','/delivery-report','/privacy','/terms','/course-registration','/reading-list'].includes(pathname);return <><CmsLiveSync/><SiteBrandSync/><VisitTracker/><PageMetadata/>{publicPage&&<SiteHeader/>}{publicPage?<SectionAccess>{children}</SectionAccess>:children}{publicPage&&<SiteFooter/>}</>;}
