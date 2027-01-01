import type { User as SupabaseUser } from '@supabase/supabase-js';
import type { User, UserRole } from '@/types';
import type { CmsRole } from '@/types/cms';
import { supabase, checked } from '@/lib/api';
const roleMap: Record<CmsRole, UserRole> = { owner: 'platform_owner', content_manager: 'admin', events_manager: 'committee_head', member: 'member' };
export function mapSupabaseUser(user: SupabaseUser, role: CmsRole = 'member'): User {
  return { id: user.id, email: user.email || '', username: user.user_metadata?.username || user.email?.split('@')[0] || '', fullNameAr: user.user_metadata?.fullNameAr || user.user_metadata?.full_name || user.email?.split('@')[0] || '', fullNameEn: user.user_metadata?.fullNameEn || user.email?.split('@')[0] || '', phone: user.user_metadata?.phone || '', role: roleMap[role], avatar: user.user_metadata?.avatar_url, isActive: true, createdAt: user.created_at };
}
const verifiedEmails=new Set<string>();
export const authService = {
  async changePassword(email:string,current:string,password:string) { checked(await supabase.auth.signInWithPassword({email,password:current})); return checked(await supabase.auth.updateUser({password})).user; },
  async signOutOtherDevices() { const {error}=await supabase.auth.signOut({scope:'others'}); if(error)throw error; },
  async updateProfile(data:Record<string,string>) { return checked(await supabase.auth.updateUser({data})).user; },
  async login(email: string, password: string) { return checked(await supabase.auth.signInWithPassword({ email, password })).user; },
  async sendOtp(email: string,shouldCreateUser=true) { const { error } = await supabase.auth.signInWithOtp({ email, options: { shouldCreateUser } }); if (error) throw error; verifiedEmails.delete(email.toLowerCase()); },
  async verify(email: string, token: string, password: string) {
    const key=email.toLowerCase();if(!verifiedEmails.has(key)){checked(await supabase.auth.verifyOtp({ email, token, type: 'email' }));verifiedEmails.add(key);}
    const result=await supabase.auth.updateUser({ password });if(result.error)throw new Error('تم تأكيد البريد، لكن لم تُحفظ كلمة المرور. راجع شرط الستة أحرف وأعد التأكيد دون طلب رمز جديد.');verifiedEmails.delete(key);return result.data.user;
  },
  async logout() { const { error } = await supabase.auth.signOut(); if (error) throw error; },
};
