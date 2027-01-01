import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { User, Language, Theme } from '@/types';
import { STORAGE_KEYS } from '@/constants';
import { useSecureSession } from '@/hooks/useSecureSession';
import { toast } from 'sonner';
import { useQuery } from '@tanstack/react-query';
import { checked,supabase,backendConfigured } from '@/lib/api';
interface AppContextType {
  theme: Theme; toggleTheme: () => void; language: Language; setLanguage: (lang: string) => void;
  toggleLanguage: () => void; isRtl: boolean; t: (ar:string,en:string,fr?:string,de?:string,ur?:string,hi?:string) => string;
  currentUser: User | null; isAuthenticated: boolean; authLoading: boolean;
  login: (email:string,password:string) => Promise<{success:boolean;message:string}>; logout: () => void;
  isSetupComplete: boolean; completeSetup: (owner: Partial<User> & {password:string}) => void;
  unreadNotificationsCount: number; sidebarOpen: boolean; toggleSidebar: () => void; setSidebarOpen: (open:boolean) => void;
}
const AppContext = createContext<AppContextType | null>(null);
export function AppProvider({ children }: { children: React.ReactNode }) {
  const [theme,setTheme] = useState<Theme>(() => localStorage.getItem(STORAGE_KEYS.THEME) === 'dark' ? 'dark' : 'light');
  const [language,setLanguageState] = useState<Language>(() => (localStorage.getItem(STORAGE_KEYS.LANGUAGE) as Language) || 'ar');
  const [sidebarOpen,setSidebarOpen] = useState(true);
  const session = useSecureSession(language);
  const notices=useQuery({queryKey:['cms','unread-notifications',session.currentUser?.id],enabled:backendConfigured&&!!session.currentUser,queryFn:async()=>{const result=await supabase.from('cms_notifications').select('id',{head:true,count:'exact'}).eq('recipient_id',session.currentUser!.id).eq('status','unread');checked(result);return result.count||0;},refetchInterval:3000});
  useEffect(() => { document.documentElement.classList.toggle('dark',theme === 'dark'); localStorage.setItem(STORAGE_KEYS.THEME,theme); },[theme]);
  useEffect(() => { const rtl=language==='ar'||language==='ur'; document.documentElement.dir=rtl?'rtl':'ltr'; document.documentElement.lang=language; localStorage.setItem(STORAGE_KEYS.LANGUAGE,language); },[language]);
  const t = useCallback((ar:string,en:string,fr?:string,de?:string,ur?:string,hi?:string) => ({ ar, en, fr:fr||en, de:de||en, ur:ur||en, hi:hi||en }[language] || en),[language]);
  const value: AppContextType = { ...session,theme,language,sidebarOpen,setSidebarOpen,t,isRtl:language==='ar'||language==='ur',isAuthenticated:Boolean(session.currentUser),isSetupComplete:true,unreadNotificationsCount:notices.data||0,
    toggleTheme:()=>setTheme(theme==='dark'?'light':'dark'),setLanguage:(lang)=>setLanguageState(lang as Language),toggleLanguage:()=>setLanguageState(language==='ar'?'en':'ar'),toggleSidebar:()=>setSidebarOpen(!sidebarOpen),
    completeSetup:()=>toast.error(t('حساب المالك الحالي محفوظ؛ استخدم تأكيد البريد في صفحة الدخول بدل إنشاء مالك جديد.','The existing owner is retained. Verify the email on the login page instead of creating another owner.')) };
  // Legacy browser records are intentionally retained, but never grant server permissions.
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
export function useApp() { const context=useContext(AppContext); if (!context) throw new Error('AppProvider is required'); return context; }
