import { NavLink,useLocation } from 'react-router-dom';
import { LayoutDashboard,Users,Calendar,BookOpen,Briefcase } from 'lucide-react';
import type { AdminGroup } from '@/constants/adminNavigation';
import type { CmsRole } from '@/types/cms';
import { useApp } from '@/contexts/AppContext';
import { useSections } from '@/hooks/useSections';
interface Props {group:AdminGroup;role:CmsRole}
const ICONS={main:LayoutDashboard,members:Users,programs:Calendar,science:BookOpen,operations:Briefcase};
export default function AdminNavigationGroup({group,role}:Props){
 const {t}=useApp();const sections=useSections();const {pathname,search}=useLocation();const Icon=ICONS[group.icon];
 const links=group.links.filter(link=>(!link.roles||link.roles.includes(role))&&!sections.data?.some(s=>s.path===`/admin${link.path?'/'+link.path:''}`&&(!s.visible||s.archived)));
 if(!links.length)return null;
 const matches=(path:string)=>pathname===`/admin/${path.split('?')[0]}`&&search===(path.includes('?')?`?${path.split('?')[1]}`:'');
 const expanded=links.some(l=>matches(l.path))||group.icon==='main';
 return <details className="admin-group" open={expanded||undefined}><summary><Icon size={18}/>{t(group.ar,group.en)}</summary>
 {links.map(link=><NavLink key={link.path} className={({isActive})=>isActive&&search===(link.path.includes('?')?`?${link.path.split('?')[1]}`:'')?'active':''} end={link.path===''} to={`/admin${link.path?`/${link.path}`:''}`}>{t(link.ar,link.en)}</NavLink>)}
 </details>;
}
