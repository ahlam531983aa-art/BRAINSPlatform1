import { Navigate,Outlet } from 'react-router-dom';
import { useApp } from '@/contexts/AppContext';
import QueryState from '@/components/features/QueryState';
export default function SessionGuard(){const {authLoading,currentUser}=useApp();if(authLoading)return <QueryState loading/>;return currentUser?<Outlet/>:<Navigate to="/login" replace/>;}
