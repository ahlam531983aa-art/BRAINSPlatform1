import { Navigate } from 'react-router-dom';
import { useApp } from '@/contexts/AppContext';
import { useServerRole } from '@/hooks/useServerRole';
import QueryState from '@/components/features/QueryState';
import { usePermissions } from '@/hooks/usePermissions';
export default function DashboardRedirect(){const {authLoading,currentUser}=useApp();const role=useServerRole();const grants=usePermissions();if(authLoading||role.isLoading||grants.isLoading)return <QueryState loading/>;if(!currentUser)return <Navigate to="/login" replace/>;if(role.error)return <QueryState error={role.error}/>;return <Navigate to={role.data==='member'&&!Object.values(grants.data?.permissions||{}).some(ops=>ops.includes('select'))?'/admin/my-membership':'/admin'} replace/>;}
