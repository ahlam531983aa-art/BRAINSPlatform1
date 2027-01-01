import { useQuery } from '@tanstack/react-query';
import { getSections } from '@/lib/management';
export function useSections(){return useQuery({queryKey:['cms','sections'],queryFn:getSections,refetchInterval:30000});}
