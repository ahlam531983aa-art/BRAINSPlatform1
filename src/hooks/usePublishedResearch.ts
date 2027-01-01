import { useQuery } from '@tanstack/react-query';
import { checked, supabase } from '@/lib/api';
import type { PublishedResearch } from '@/types/research';
export function usePublishedResearch() {
  return useQuery({ queryKey: ['cms', 'public-research'],
    queryFn: async () => checked(await supabase.from('researchers').select('id,title_ar,title_en,lead_researcher,abstract_ar,abstract_en,year,file_url,pdf_authorized').eq('status', 'published').eq('is_test',false).order('year', { ascending: false })) as PublishedResearch[],
    refetchInterval: 30000 });
}
