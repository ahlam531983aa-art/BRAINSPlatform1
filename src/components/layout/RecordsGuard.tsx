import { Outlet,useParams } from 'react-router-dom';
import { useServerRole } from '@/hooks/useServerRole';
import { usePermissions } from '@/hooks/usePermissions';
import { RECORDS } from '@/constants/records';
import QueryState from '@/components/features/QueryState';
export default function RecordsGuard(){const {resource=''}=useParams();const role=useServerRole();const grants=usePermissions();const config=RECORDS[resource];const allowed=config?.roles||(resource==='financial_transactions'?['owner']:['owner','content_manager']);if(role.isLoading||grants.isLoading)return <QueryState loading/>;if(!config||!allowed.includes(role.data!)&&!grants.data?.permissions[resource]?.includes('select'))return <p className="site-error">هذا المورد غير موجود أو ليس ضمن صلاحياتك.</p>;return <Outlet/>;}
