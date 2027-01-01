import { Navigate,Outlet,useLocation } from 'react-router-dom';
import { useApp } from '@/contexts/AppContext';
import { useServerRole } from '@/hooks/useServerRole';
import { usePermissions } from '@/hooks/usePermissions';
import { delegatedPathAllowed } from '@/lib/delegatedAccess';
import type { CmsRole } from '@/types/cms';
import QueryState from '@/components/features/QueryState';
interface Props {roles:CmsRole[]}
export default function AdminGuard({roles}:Props){const {currentUser,authLoading,t}=useApp();const role=useServerRole();const permissions=usePermissions();const {pathname}=useLocation();if(authLoading||role.isLoading||permissions.isLoading)return <QueryState loading/>;if(!currentUser)return <Navigate to="/login" state={{returnTo:pathname}} replace/>;if(role.error||permissions.error)return <QueryState error={role.error||permissions.error}/>;const grants=permissions.data?.permissions||{};const delegated=role.data==='member'&&(delegatedPathAllowed(pathname,grants)||pathname==='/admin'&&roles.length>1&&Object.values(grants).some(ops=>ops.includes('select')));if(!roles.includes(role.data!)&&!delegated)return <Navigate to="/admin/my-membership" replace/>;return <Outlet/>;}
