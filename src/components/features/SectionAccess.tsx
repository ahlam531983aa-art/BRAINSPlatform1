import type { ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { useSections } from '@/hooks/useSections';
import { useSiteSettings } from '@/hooks/useCms';
import { useServerRole } from '@/hooks/useServerRole';
interface Props {children:ReactNode}
export default function SectionAccess({children}:Props){const {pathname,search}=useLocation();const sections=useSections();const settings=useSiteSettings();const role=useServerRole();const section=sections.data?.find(s=>(s.path===pathname+search||s.path===pathname)&&(!s.visible||s.archived));const owner=role.data==='owner';if(!owner&&(settings.data?.maintenance_mode==='yes'||section&&(!section.visible||section.archived)))return <main id="main-content" className="brains-site site-container collection-page"><p className="site-empty">{settings.data?.maintenance_mode==='yes'?'الموقع في وضع الصيانة؛ يرجى العودة لاحقًا.':'هذا القسم مخفي حاليًا بواسطة إدارة الجمعية.'}</p></main>;return <>{children}</>;}
