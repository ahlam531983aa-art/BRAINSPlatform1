export type CmsRole = 'owner' | 'content_manager' | 'events_manager' | 'member';
export type ContentKind = 'award' | 'person' | 'committee' | 'publication' | 'activity' | 'news' | 'page' | 'menu' | 'media';
export type PublishStatus = 'draft' | 'published' | 'hidden' | 'archived';
export interface CmsItem {
  id: string; kind: ContentKind; category: string; title_ar: string; title_en: string;
  description_ar: string; description_en: string; image_url: string; image_alt: string;
  file_url: string; external_url: string; year: number | null; status: PublishStatus;
  sort_order: number; metadata: Record<string, string>; user_id?: string; created_at?: string; updated_at?: string;
}
export interface MembershipOption { value: string; ar: string; en: string; fee?:number;duration_months?:number;benefits?:string }
export interface SiteSettings {
  [key: string]: string | string[] | MembershipOption[] | undefined;
  section_order: string[]; hidden_sections: string[]; membership_types: MembershipOption[];
}
export interface DbEvent {
  id: string; title_ar: string; title_en: string; description_ar: string; description_en: string;
  event_type: string; status: string; publication_status: PublishStatus; registration_open: boolean;
  date: string | null; end_date: string | null; time: string; location: string; capacity: number;
  registered: number; fee: number; image_url: string; image_alt: string; gallery: string[];
}
export interface DbMember {
  id: string; user_id: string | null; name_ar: string; name_en: string; email: string; phone: string;
  membership_type: string; status: string; membership_number: string; specialization: string;
  public_consent: boolean; public_bio: string; avatar_url: string; decision_reason: string; decided_at: string;
  verification_token:string;expiry_date:string|null;membership_expiry:string|null;
}
export interface Registration { id: string; event_id: string; registrant_name: string; registrant_email: string; registrant_phone: string; status: string; is_waitlist: boolean; attended: boolean; qr_code: string; registration_date: string; events?: { title_ar: string; title_en: string } }
