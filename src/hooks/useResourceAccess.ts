import { useServerRole } from '@/hooks/useServerRole';
import { usePermissions } from '@/hooks/usePermissions';
import { RECORDS } from '@/constants/records';
export function useResourceAccess(resource:string){const role=useServerRole();const permissions=usePermissions();const configured=RECORDS[resource]?.roles;const base=role.data==='owner'||Boolean(configured?.includes(role.data!))||!configured&&((role.data==='content_manager'&&['cms_items','courses','researchers','certificate_assets'].includes(resource))||(role.data==='events_manager'&&['events','event_registrations','cms_items'].includes(resource)));return {can:(operation:string)=>Boolean(base||permissions.data?.permissions[resource]?.includes(operation))};}
