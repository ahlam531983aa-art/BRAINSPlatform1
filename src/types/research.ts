export interface PublishedResearch {
  id: string;
  title_ar: string;
  title_en: string | null;
  lead_researcher: string | null;
  abstract_ar: string | null;
  abstract_en: string | null;
  year: number | null;
  file_url: string | null;
  pdf_authorized: boolean;
}
