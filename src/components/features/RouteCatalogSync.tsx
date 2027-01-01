import { useEffect,useMemo } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { useRouteCatalog } from '@/contexts/RouteCatalogContext';
import { useHomeCatalog } from '@/constants/homeBlocks';
import { useServerRole } from '@/hooks/useServerRole';
import { checked,supabase } from '@/lib/api';
export default function RouteCatalogSync(){const routes=useRouteCatalog();const home=useHomeCatalog();const catalog=useMemo(()=>[...home,...routes],[home,routes]);const role=useServerRole();const client=useQueryClient();useEffect(()=>{if(role.data!=='owner')return;let alive=true;void supabase.rpc('brains_register_sections',{catalog}).then(checked).then(()=>supabase.rpc('brains_initialize_credits_placement')).then(checked).then(()=>{if(alive){void client.invalidateQueries({queryKey:['cms','sections']});void client.invalidateQueries({queryKey:['cms','public-people']});}}).catch((error:Error)=>{if(alive)toast.error(error.message);});return()=>{alive=false;};},[role.data,catalog,client]);return null;}
