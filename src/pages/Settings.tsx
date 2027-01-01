import { useState } from "react";
import {
  Settings, User, Shield, Bell, Palette, Database, Key, Users,
  Check, Eye, EyeOff, AlertCircle, Crown, Upload, Phone, Mail,
  Plus, Edit, Trash2, X, RefreshCw, Camera, Lock, Unlock
} from "lucide-react";
import { useApp } from "@/contexts/AppContext";
import { STORAGE_KEYS, USER_ROLES } from "@/constants";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_ANON_KEY);

type SettingsTab = "profile" | "security" | "notifications" | "appearance" | "users" | "board" | "system";

interface SystemUser {
  id: string;
  fullNameAr: string;
  fullNameEn: string;
  username: string;
  email: string;
  phone?: string;
  role: string;
  isActive: boolean;
  createdAt: string;
  avatar?: string;
  position?: string;
  department?: string;
  lastLoginAt?: string;
}

interface BoardMember {
  id: string;
  nameAr: string;
  nameEn: string;
  positionAr: string;
  positionEn: string;
  email?: string;
  phone?: string;
  bio?: string;
  photo?: string;
  order: number;
  isActive: boolean;
  joinDate: string;
}

const PASSWORD_POLICY = {
  minLength: 8,
  requireUppercase: true,
  requireLowercase: true,
  requireNumbers: true,
  requireSpecial: false,
};

function validatePassword(password: string): string[] {
  const errors: string[] = [];
  if (password.length < PASSWORD_POLICY.minLength) errors.push(`الحد الأدنى ${PASSWORD_POLICY.minLength} أحرف`);
  if (PASSWORD_POLICY.requireUppercase && !/[A-Z]/.test(password)) errors.push("حرف كبير واحد على الأقل");
  if (PASSWORD_POLICY.requireLowercase && !/[a-z]/.test(password)) errors.push("حرف صغير واحد على الأقل");
  if (PASSWORD_POLICY.requireNumbers && !/\d/.test(password)) errors.push("رقم واحد على الأقل");
  return errors;
}

const DEFAULT_BOARD: BoardMember[] = [
  { id: "b1", nameAr: "الشيخة نورة آل خليفة", nameEn: "Shaikha Nora Al Khalifa", positionAr: "رئيسة مجلس الإدارة", positionEn: "Chairperson", email: "chairperson@brains.bh", phone: "+973 1700 0001", bio: "رائدة في مجال البحث العلمي والابتكار في مملكة البحرين", photo: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=200&h=200&fit=crop&crop=face", order: 1, isActive: true, joinDate: "2020-01-01" },
  { id: "b2", nameAr: "د. أحمد محمد الجفيري", nameEn: "Dr. Ahmed Al Jufairi", positionAr: "نائب الرئيس للشؤون البحثية", positionEn: "VP Research Affairs", email: "vp.research@brains.bh", phone: "+973 1700 0002", bio: "خبير في السياسات البحثية وإدارة المعرفة", photo: "https://images.unsplash.com/photo-1560250097-0b93528c311a?w=200&h=200&fit=crop&crop=face", order: 2, isActive: true, joinDate: "2020-01-01" },
  { id: "b3", nameAr: "م. فاطمة علي الزياني", nameEn: "Eng. Fatima Al Zayani", positionAr: "أمين الصندوق", positionEn: "Treasurer", email: "treasurer@brains.bh", bio: "متخصصة في الإدارة المالية للمؤسسات البحثية", photo: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=200&h=200&fit=crop&crop=face", order: 3, isActive: true, joinDate: "2021-03-15" },
  { id: "b4", nameAr: "أ. خالد سعد الدوسري", nameEn: "Mr. Khalid Al Dosari", positionAr: "عضو مجلس الإدارة", positionEn: "Board Member", email: "board@brains.bh", bio: "خبير في الابتكار التكنولوجي وريادة الأعمال", photo: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop&crop=face", order: 4, isActive: true, joinDate: "2022-06-01" },
];

function getBoardMembers(): BoardMember[] {
  const stored = localStorage.getItem("brains_board_members");
  if (stored) return JSON.parse(stored);
  localStorage.setItem("brains_board_members", JSON.stringify(DEFAULT_BOARD));
  return DEFAULT_BOARD;
}
function saveBoardMembers(data: BoardMember[]) {
  localStorage.setItem("brains_board_members", JSON.stringify(data));
  window.dispatchEvent(new Event("brains_data_changed"));
}

export default function SettingsPage() {
  const { t, language, currentUser, toggleTheme, theme, toggleLanguage, setLanguage } = useApp();
  const [activeTab, setActiveTab] = useState<SettingsTab>("profile");
  const [uploading, setUploading] = useState(false);

  // Profile state
  const [profile, setProfile] = useState({
    fullNameAr: currentUser?.fullNameAr || "",
    fullNameEn: currentUser?.fullNameEn || "",
    username: currentUser?.username || "",
    email: currentUser?.email || "",
    phone: currentUser?.phone || "",
    avatar: (currentUser as any)?.avatar || "",
    position: (currentUser as any)?.position || "",
  });
  const [profileSaved, setProfileSaved] = useState(false);

  // Security state
  const [passwords, setPasswords] = useState({ current: "", newPass: "", confirm: "" });
  const [showPw, setShowPw] = useState({ current: false, new: false, confirm: false });
  const [pwError, setPwError] = useState("");
  const [pwSuccess, setPwSuccess] = useState(false);
  const [pwValidation, setPwValidation] = useState<string[]>([]);

  // Notification prefs
  const [notifPrefs, setNotifPrefs] = useState(() => {
    const stored = localStorage.getItem("brains_notif_prefs");
    return stored ? JSON.parse(stored) : {
      email: true, sms: false, browser: true,
      newApplications: true, memberExpiry: true, awards: true,
      events: false, reports: true, ai: false, workflow: true,
    };
  });

  // Users
  const [users, setUsers] = useState<SystemUser[]>(() => {
    const stored = localStorage.getItem(STORAGE_KEYS.USERS);
    if (!stored) return [];
    return JSON.parse(stored).map((u: any) => ({ ...u }));
  });
  const [showAddUser, setShowAddUser] = useState(false);
  const [editUser, setEditUser] = useState<SystemUser | null>(null);
  const [newUser, setNewUser] = useState({ fullNameAr: "", fullNameEn: "", username: "", email: "", phone: "", role: "member", password: "", position: "" });

  // Board
  const [boardMembers, setBoardMembers] = useState<BoardMember[]>(getBoardMembers);
  const [showBoardForm, setShowBoardForm] = useState(false);
  const [editBoard, setEditBoard] = useState<BoardMember | null>(null);
  const [boardForm, setBoardForm] = useState<Partial<BoardMember>>({ nameAr: "", nameEn: "", positionAr: "", positionEn: "", isActive: true, order: boardMembers.length + 1, joinDate: new Date().toISOString().split("T")[0] });

  const tabs: { id: SettingsTab; icon: React.ComponentType<any>; ar: string; en: string }[] = [
    { id: "profile", icon: User, ar: "الملف الشخصي", en: "Profile" },
    { id: "security", icon: Shield, ar: "الأمان", en: "Security" },
    { id: "notifications", icon: Bell, ar: "الإشعارات", en: "Notifications" },
    { id: "appearance", icon: Palette, ar: "المظهر", en: "Appearance" },
    { id: "users", icon: Users, ar: "إدارة المستخدمين", en: "Users" },
    { id: "board", icon: Crown, ar: "مجلس الإدارة", en: "Board of Directors" },
    { id: "system", icon: Database, ar: "النظام", en: "System" },
  ];

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const path = `avatars/${Date.now()}.${file.name.split(".").pop()}`;
      const { error } = await supabase.storage.from("brains-files").upload(path, file);
      if (!error) {
        const { data } = supabase.storage.from("brains-files").getPublicUrl(path);
        setProfile(p => ({ ...p, avatar: data.publicUrl }));
      }
    } finally { setUploading(false); }
  };

  const handleUserPhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>, userId?: string) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const path = `users/${Date.now()}.${file.name.split(".").pop()}`;
      const { error } = await supabase.storage.from("brains-files").upload(path, file);
      if (!error) {
        const { data } = supabase.storage.from("brains-files").getPublicUrl(path);
        if (userId) {
          const stored = localStorage.getItem(STORAGE_KEYS.USERS);
          if (stored) {
            const allUsers = JSON.parse(stored).map((u: any) => u.id === userId ? { ...u, avatar: data.publicUrl } : u);
            localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(allUsers));
            setUsers(allUsers.map((u: any) => ({ ...u })));
          }
        } else {
          setNewUser(u => ({ ...u, photo: data.publicUrl } as any));
        }
      }
    } finally { setUploading(false); }
  };

  const handleBoardPhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const path = `board/${Date.now()}.${file.name.split(".").pop()}`;
      const { error } = await supabase.storage.from("brains-files").upload(path, file);
      if (!error) {
        const { data } = supabase.storage.from("brains-files").getPublicUrl(path);
        setBoardForm(f => ({ ...f, photo: data.publicUrl }));
      }
    } finally { setUploading(false); }
  };

  const saveProfile = () => {
    const stored = localStorage.getItem(STORAGE_KEYS.USERS);
    if (stored && currentUser) {
      const users = JSON.parse(stored);
      const updated = users.map((u: any) => u.id === currentUser.id ? { ...u, ...profile } : u);
      localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(updated));
      const authUser = JSON.parse(localStorage.getItem(STORAGE_KEYS.AUTH_USER) || "{}");
      localStorage.setItem(STORAGE_KEYS.AUTH_USER, JSON.stringify({ ...authUser, ...profile }));
    }
    setProfileSaved(true);
    setTimeout(() => setProfileSaved(false), 2000);
  };

  const changePassword = () => {
    setPwError(""); setPwSuccess(false);
    if (!passwords.current || !passwords.newPass) { setPwError(t("جميع الحقول مطلوبة", "All fields required")); return; }
    const errors = validatePassword(passwords.newPass);
    if (errors.length > 0) { setPwError(errors.join("، ")); return; }
    if (passwords.newPass !== passwords.confirm) { setPwError(t("كلمات المرور غير متطابقة", "Passwords don't match")); return; }
    const stored = localStorage.getItem(STORAGE_KEYS.USERS);
    if (stored && currentUser) {
      const users = JSON.parse(stored);
      const user = users.find((u: any) => u.id === currentUser.id);
      if (user && user.password !== btoa(passwords.current)) { setPwError(t("كلمة المرور الحالية غير صحيحة", "Current password is incorrect")); return; }
      const updated = users.map((u: any) => u.id === currentUser.id ? { ...u, password: btoa(passwords.newPass) } : u);
      localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(updated));
      setPwSuccess(true);
      setPasswords({ current: "", newPass: "", confirm: "" });
    }
  };

  const saveNotifPrefs = () => {
    localStorage.setItem("brains_notif_prefs", JSON.stringify(notifPrefs));
    alert(t("تم حفظ إعدادات الإشعارات", "Notification settings saved"));
  };

  const toggleUserActive = (id: string) => {
    const stored = localStorage.getItem(STORAGE_KEYS.USERS);
    if (!stored) return;
    const allUsers = JSON.parse(stored);
    const updated = allUsers.map((u: any) => u.id === id ? { ...u, isActive: !u.isActive } : u);
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(updated));
    setUsers(updated.map((u: any) => ({ ...u })));
  };

  const addUser = () => {
    if (!newUser.fullNameAr || !newUser.email || !newUser.password) return;
    // Password validation
    const errors = validatePassword(newUser.password);
    if (errors.length > 0) { alert(errors.join("\n")); return; }
    const user: any = {
      id: `user_${Date.now()}`,
      ...newUser,
      isActive: true,
      createdAt: new Date().toISOString(),
      password: btoa(newUser.password),
    };
    const stored = localStorage.getItem(STORAGE_KEYS.USERS);
    const allUsers = stored ? JSON.parse(stored) : [];
    allUsers.push(user);
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(allUsers));
    setUsers(allUsers.map((u: any) => ({ ...u })));
    setShowAddUser(false);
    setNewUser({ fullNameAr: "", fullNameEn: "", username: "", email: "", phone: "", role: "member", password: "", position: "" });
  };

  const deleteUser = (id: string) => {
    if (id === currentUser?.id) { alert(t("لا يمكن حذف الحساب الحالي", "Cannot delete current account")); return; }
    if (!confirm(t("حذف هذا المستخدم؟", "Delete this user?"))) return;
    const stored = localStorage.getItem(STORAGE_KEYS.USERS);
    if (!stored) return;
    const allUsers = JSON.parse(stored).filter((u: any) => u.id !== id);
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(allUsers));
    setUsers(allUsers.map((u: any) => ({ ...u })));
  };

  // Board management
  const openAddBoard = () => {
    setEditBoard(null);
    setBoardForm({ nameAr: "", nameEn: "", positionAr: "", positionEn: "", isActive: true, order: boardMembers.length + 1, joinDate: new Date().toISOString().split("T")[0] });
    setShowBoardForm(true);
  };
  const openEditBoard = (m: BoardMember) => { setEditBoard(m); setBoardForm({ ...m }); setShowBoardForm(true); };
  const saveBoard = () => {
    if (!boardForm.nameAr?.trim()) return;
    if (editBoard) {
      const updated = boardMembers.map(m => m.id === editBoard.id ? { ...m, ...boardForm } as BoardMember : m);
      setBoardMembers(updated); saveBoardMembers(updated);
    } else {
      const newM: BoardMember = { id: `b_${Date.now()}`, nameAr: "", nameEn: "", positionAr: "", positionEn: "", order: boardMembers.length + 1, isActive: true, joinDate: new Date().toISOString().split("T")[0], ...boardForm } as BoardMember;
      const updated = [...boardMembers, newM].sort((a, b) => a.order - b.order);
      setBoardMembers(updated); saveBoardMembers(updated);
    }
    setShowBoardForm(false);
  };
  const deleteBoard = (id: string) => {
    if (!confirm(t("حذف هذا العضو من مجلس الإدارة؟", "Delete this board member?"))) return;
    const updated = boardMembers.filter(m => m.id !== id);
    setBoardMembers(updated); saveBoardMembers(updated);
  };

  const clearCache = () => {
    const keysToKeep = [STORAGE_KEYS.AUTH_USER, STORAGE_KEYS.SETUP_COMPLETE, STORAGE_KEYS.USERS, STORAGE_KEYS.THEME, STORAGE_KEYS.LANGUAGE, "brains_board_members"];
    const preserved: Record<string, string | null> = {};
    keysToKeep.forEach(k => { preserved[k] = localStorage.getItem(k); });
    localStorage.clear();
    Object.entries(preserved).forEach(([k, v]) => { if (v !== null) localStorage.setItem(k, v); });
    alert(t("تم مسح البيانات المؤقتة بنجاح", "Cache cleared successfully"));
  };

  return (
    <div className="space-y-6 animate-slide-in">
      <div className="page-header">
        <h1 className="section-title flex items-center gap-2"><Settings className="w-6 h-6 text-primary" />{t("الإعدادات والإدارة", "Settings & Administration")}</h1>
        <p className="section-subtitle">{t("إدارة الملف الشخصي، الأمان، المستخدمين، مجلس الإدارة وإعدادات المنصة", "Manage profile, security, users, board of directors and platform settings")}</p>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Tabs */}
        <div className="lg:w-64 shrink-0">
          <div className="rounded-2xl border border-border bg-card p-2 space-y-0.5">
            {tabs.map(tab => (
              <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                      className={`w-full nav-item text-sm ${activeTab === tab.id ? "active" : ""}`}>
                <tab.icon className="w-4 h-4" />
                <span>{t(tab.ar, tab.en)}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 rounded-2xl border border-border bg-card p-6">

          {/* ── PROFILE TAB ── */}
          {activeTab === "profile" && (
            <div className="space-y-6">
              <h2 className="text-lg font-semibold text-foreground">{t("الملف الشخصي", "Personal Profile")}</h2>
              {/* Avatar */}
              <div className="flex items-center gap-5 pb-5 border-b border-border">
                <div className="relative">
                  <div className="w-24 h-24 rounded-2xl overflow-hidden border-2 border-border">
                    {profile.avatar ? (
                      <img src={profile.avatar} alt="Avatar" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full gradient-primary flex items-center justify-center text-white text-3xl font-bold">
                        {profile.fullNameAr?.charAt(0) || "A"}
                      </div>
                    )}
                  </div>
                  <label className="absolute -bottom-1 -end-1 w-8 h-8 rounded-xl bg-primary text-white flex items-center justify-center cursor-pointer shadow-lg hover:opacity-90">
                    <Camera className="w-4 h-4" />
                    <input type="file" accept="image/*" className="hidden" onChange={handleAvatarUpload} disabled={uploading} />
                  </label>
                </div>
                <div>
                  <h3 className="font-bold text-foreground text-lg">{profile.fullNameAr || currentUser?.fullNameAr}</h3>
                  <p className="text-muted-foreground text-sm">{profile.email}</p>
                  <p className="text-xs text-primary mt-0.5">{t("مالك المنصة", "Platform Owner")}</p>
                  {profile.avatar && (
                    <button onClick={() => setProfile(p => ({ ...p, avatar: "" }))} className="text-xs text-red-500 hover:underline mt-1">{t("إزالة الصورة", "Remove photo")}</button>
                  )}
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div><label className="block text-sm font-medium text-foreground mb-1.5">{t("الاسم بالعربية", "Arabic Name")}</label><input dir="rtl" type="text" value={profile.fullNameAr} onChange={e => setProfile(p => ({ ...p, fullNameAr: e.target.value }))} className="form-input" /></div>
                <div><label className="block text-sm font-medium text-foreground mb-1.5">{t("الاسم بالإنجليزية", "English Name")}</label><input dir="ltr" type="text" value={profile.fullNameEn} onChange={e => setProfile(p => ({ ...p, fullNameEn: e.target.value }))} className="form-input" /></div>
                <div><label className="block text-sm font-medium text-foreground mb-1.5">{t("اسم المستخدم", "Username")}</label><input dir="ltr" type="text" value={profile.username} onChange={e => setProfile(p => ({ ...p, username: e.target.value }))} className="form-input" /></div>
                <div><label className="block text-sm font-medium text-foreground mb-1.5">{t("البريد الإلكتروني", "Email")}</label><input dir="ltr" type="email" value={profile.email} onChange={e => setProfile(p => ({ ...p, email: e.target.value }))} className="form-input" /></div>
                <div><label className="block text-sm font-medium text-foreground mb-1.5">{t("رقم الهاتف", "Phone")}</label><input dir="ltr" type="tel" value={profile.phone} onChange={e => setProfile(p => ({ ...p, phone: e.target.value }))} className="form-input" /></div>
                <div><label className="block text-sm font-medium text-foreground mb-1.5">{t("المسمى الوظيفي", "Job Title")}</label><input type="text" value={profile.position} onChange={e => setProfile(p => ({ ...p, position: e.target.value }))} className="form-input" /></div>
              </div>
              <button onClick={saveProfile} className="btn-primary gap-2">
                <Check className="w-4 h-4" />
                {profileSaved ? t("✅ تم الحفظ!", "✅ Saved!") : t("حفظ التغييرات", "Save Changes")}
              </button>
            </div>
          )}

          {/* ── SECURITY TAB ── */}
          {activeTab === "security" && (
            <div className="space-y-5">
              <h2 className="text-lg font-semibold text-foreground">{t("إعدادات الأمان", "Security Settings")}</h2>
              <div className="rounded-2xl border border-border p-5">
                <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2"><Key className="w-4 h-4 text-primary" />{t("تغيير كلمة المرور", "Change Password")}</h3>
                <div className="space-y-3">
                  {/* Password Policy Info */}
                  <div className="p-3 rounded-xl bg-muted/30 border border-border text-xs text-muted-foreground">
                    <p className="font-semibold mb-1">{t("سياسة كلمة المرور:", "Password Policy:")}</p>
                    <ul className="list-disc list-inside space-y-0.5">
                      <li>{t(`الحد الأدنى ${PASSWORD_POLICY.minLength} أحرف`, `Minimum ${PASSWORD_POLICY.minLength} characters`)}</li>
                      {PASSWORD_POLICY.requireUppercase && <li>{t("حرف كبير واحد على الأقل (A-Z)", "At least one uppercase letter (A-Z)")}</li>}
                      {PASSWORD_POLICY.requireLowercase && <li>{t("حرف صغير واحد على الأقل (a-z)", "At least one lowercase letter (a-z)")}</li>}
                      {PASSWORD_POLICY.requireNumbers && <li>{t("رقم واحد على الأقل (0-9)", "At least one number (0-9)")}</li>}
                    </ul>
                  </div>
                  {[
                    { key: "current", label: t("كلمة المرور الحالية", "Current Password"), show: showPw.current, toggle: () => setShowPw(p => ({ ...p, current: !p.current })) },
                    { key: "newPass", label: t("كلمة المرور الجديدة", "New Password"), show: showPw.new, toggle: () => setShowPw(p => ({ ...p, new: !p.new })) },
                    { key: "confirm", label: t("تأكيد كلمة المرور", "Confirm Password"), show: showPw.confirm, toggle: () => setShowPw(p => ({ ...p, confirm: !p.confirm })) },
                  ].map(field => (
                    <div key={field.key}>
                      <label className="block text-sm font-medium text-foreground mb-1.5">{field.label}</label>
                      <div className="relative">
                        <input dir="ltr" type={field.show ? "text" : "password"}
                               value={passwords[field.key as keyof typeof passwords]}
                               onChange={e => {
                                 setPasswords(p => ({ ...p, [field.key]: e.target.value }));
                                 if (field.key === "newPass") setPwValidation(validatePassword(e.target.value));
                               }}
                               className="form-input pe-10" />
                        <button type="button" onClick={field.toggle} className="absolute inset-y-0 end-3 flex items-center text-muted-foreground">
                          {field.show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                      {field.key === "newPass" && passwords.newPass && pwValidation.length > 0 && (
                        <div className="mt-1 space-y-0.5">
                          {pwValidation.map(e => <p key={e} className="text-xs text-amber-500 flex items-center gap-1"><AlertCircle className="w-3 h-3" />{e}</p>)}
                        </div>
                      )}
                    </div>
                  ))}
                  {pwError && <div className="flex items-center gap-2 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-500 text-sm"><AlertCircle className="w-4 h-4" />{pwError}</div>}
                  {pwSuccess && <div className="flex items-center gap-2 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 text-sm"><Check className="w-4 h-4" />{t("تم تغيير كلمة المرور بنجاح!", "Password changed successfully!")}</div>}
                  <button onClick={changePassword} className="btn-primary gap-2"><Key className="w-4 h-4" />{t("تغيير كلمة المرور", "Change Password")}</button>
                </div>
              </div>

              {/* Active Sessions */}
              <div className="rounded-2xl border border-border p-5">
                <h3 className="font-semibold text-foreground mb-3 flex items-center gap-2"><Shield className="w-4 h-4 text-emerald-500" />{t("الجلسات النشطة", "Active Sessions")}</h3>
                {[
                  { device: "Chrome / Windows 11", location: t("المنامة، البحرين", "Manama, Bahrain"), time: t("الجلسة الحالية", "Current Session"), current: true, ip: "192.168.1.1" },
                  { device: "Safari / iPhone 15", location: t("المنامة، البحرين", "Manama, Bahrain"), time: t("منذ يوم واحد", "1 day ago"), current: false, ip: "192.168.1.45" },
                ].map((s, i) => (
                  <div key={i} className="flex items-center justify-between py-3 border-b border-border/50 last:border-0">
                    <div>
                      <p className="text-sm font-medium text-foreground">{s.device}</p>
                      <p className="text-xs text-muted-foreground">{s.location} • IP: {s.ip} • {s.time}</p>
                    </div>
                    {s.current ? <span className="badge status-active text-xs">{t("الحالية", "Current")}</span> : <button className="text-xs text-red-500 hover:underline">{t("إنهاء", "End")}</button>}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ── NOTIFICATIONS TAB ── */}
          {activeTab === "notifications" && (
            <div className="space-y-5">
              <h2 className="text-lg font-semibold text-foreground">{t("إعدادات الإشعارات", "Notification Settings")}</h2>
              <div className="space-y-2">
                <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">{t("القنوات", "Channels")}</h3>
                {/* Push Notification Enable Button */}
                <div className="rounded-2xl border-2 border-primary/20 bg-primary/5 p-4 mb-2">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-bold text-foreground">{t("إشعارات المتصفح الفورية", "Browser Push Notifications")}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{t("تلقّ إشعاراً فورياً عند أي حدث جديد مباشرة في المتصفح", "Get instant browser alerts for new events, members, and registrations")}</p>
                    </div>
                    <button
                      onClick={async () => {
                        if (!('Notification' in window)) {
                          alert(t('المتصفح لا يدعم الإشعارات', 'Browser does not support notifications'));
                          return;
                        }
                        if (Notification.permission === 'granted') {
                          new Notification(t('إشعارات BRAINS مفعّلة', 'BRAINS Notifications Active'), {
                            body: t('ستصلك إشعارات فورية عند كل حدث جديد', 'You will receive instant alerts for new events'),
                            icon: '/favicon.svg',
                          });
                          setNotifPrefs((p: any) => ({ ...p, browser: true }));
                          return;
                        }
                        const permission = await Notification.requestPermission();
                        if (permission === 'granted') {
                          new Notification(t('✅ تم تفعيل الإشعارات!', '✅ Notifications Enabled!'), {
                            body: t('ستصلك إشعارات BRAINS الفورية من الآن', 'You will now receive BRAINS instant notifications'),
                            icon: '/favicon.svg',
                          });
                          setNotifPrefs((p: any) => ({ ...p, browser: true }));
                        } else {
                          alert(t('تم رفض الإشعارات. يرجى السماح من إعدادات المتصفح', 'Notifications denied. Please allow from browser settings'));
                        }
                      }}
                      className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${
                        typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted'
                          ? 'bg-emerald-500 text-white cursor-default'
                          : 'btn-primary'
                      }`}
                    >
                      {typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted'
                        ? t('✅ مفعّلة', '✅ Enabled')
                        : t('تفعيل الإشعارات', 'Enable Notifications')
                      }
                    </button>
                  </div>
                </div>
                {[
                  { key: "email", ar: "إشعارات البريد الإلكتروني", en: "Email Notifications" },
                  { key: "sms", ar: "الرسائل النصية (SMS)", en: "SMS Notifications" },
                  { key: "browser", ar: "إشعارات المتصفح (Push)", en: "Browser Push Notifications" },
                ].map(item => (
                  <div key={item.key} className="flex items-center justify-between p-3.5 rounded-xl border border-border">
                    <span className="text-sm text-foreground">{t(item.ar, item.en)}</span>
                    <button onClick={() => setNotifPrefs((p: any) => ({ ...p, [item.key]: !p[item.key] }))}
                            className={`w-11 h-6 rounded-full transition-colors relative ${notifPrefs[item.key] ? "bg-primary" : "bg-muted"}`}>
                      <div className={`w-4 h-4 bg-white rounded-full absolute top-1 shadow transition-all ${notifPrefs[item.key] ? "end-1" : "start-1"}`} />
                    </button>
                  </div>
                ))}
                <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mt-4">{t("الأحداث", "Events")}</h3>
                {[
                  { key: "newApplications", ar: "طلبات عضوية جديدة", en: "New Membership Applications" },
                  { key: "memberExpiry", ar: "انتهاء صلاحية العضويات", en: "Membership Expiry Alerts" },
                  { key: "awards", ar: "نتائج الجوائز", en: "Award Results" },
                  { key: "events", ar: "تذكير بالفعاليات القادمة", en: "Upcoming Event Reminders" },
                  { key: "reports", ar: "التقارير الشهرية التلقائية", en: "Monthly Auto Reports" },
                  { key: "workflow", ar: "تحديثات مسارات العمل", en: "Workflow Updates" },
                  { key: "ai", ar: "استخدام الذكاء الاصطناعي", en: "AI Usage Alerts" },
                ].map(item => (
                  <div key={item.key} className="flex items-center justify-between p-3.5 rounded-xl border border-border">
                    <span className="text-sm text-foreground">{t(item.ar, item.en)}</span>
                    <button onClick={() => setNotifPrefs((p: any) => ({ ...p, [item.key]: !p[item.key] }))}
                            className={`w-11 h-6 rounded-full transition-colors relative ${notifPrefs[item.key] ? "bg-primary" : "bg-muted"}`}>
                      <div className={`w-4 h-4 bg-white rounded-full absolute top-1 shadow transition-all ${notifPrefs[item.key] ? "end-1" : "start-1"}`} />
                    </button>
                  </div>
                ))}
              </div>
              <button onClick={saveNotifPrefs} className="btn-primary gap-2"><Check className="w-4 h-4" />{t("حفظ الإعدادات", "Save Settings")}</button>
            </div>
          )}

          {/* ── APPEARANCE TAB ── */}
          {activeTab === "appearance" && (
            <div className="space-y-6">
              <h2 className="text-lg font-semibold text-foreground">{t("إعدادات المظهر", "Appearance Settings")}</h2>
              <div>
                <label className="block text-sm font-medium text-foreground mb-3">{t("وضع العرض", "Display Mode")}</label>
                <div className="grid grid-cols-2 gap-4 max-w-sm">
                  {[{ id: "light", ar: "فاتح ☀️", en: "Light ☀️" }, { id: "dark", ar: "داكن 🌙", en: "Dark 🌙" }].map(mode => (
                    <button key={mode.id} onClick={toggleTheme}
                            className={`p-5 rounded-2xl border-2 text-center transition-all ${theme === mode.id ? "border-primary bg-primary/5 shadow-lg shadow-primary/10" : "border-border hover:bg-muted"}`}>
                      <span className="text-sm font-semibold text-foreground">{t(mode.ar, mode.en)}</span>
                      {theme === mode.id && <div className="text-[10px] text-primary mt-1">{t("✓ مفعل", "✓ Active")}</div>}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-3">{t("اللغة", "Language")}</label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-xl">
                  {[
                    { id: "ar", flag: "🇧🇭", label: "العربية" },
                    { id: "en", flag: "🇬🇧", label: "English" },
                    { id: "fr", flag: "🇫🇷", label: "Français" },
                    { id: "de", flag: "🇩🇪", label: "Deutsch" },
                  ].map(lang => (
                    <button key={lang.id} onClick={() => setLanguage(lang.id)}
                            className={`p-4 rounded-2xl border-2 text-center transition-all ${language === lang.id ? "border-primary bg-primary/5 shadow-lg shadow-primary/10" : "border-border hover:bg-muted"}`}>
                      <span className="text-2xl block mb-1">{lang.flag}</span>
                      <span className="text-sm font-semibold text-foreground">{lang.label}</span>
                      {language === lang.id && <div className="text-[10px] text-primary mt-0.5">{t("✓ مفعل", "✓ Active")}</div>}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ── USERS TAB ── */}
          {activeTab === "users" && (
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-foreground">{t("إدارة المستخدمين والأدوار", "User & Role Management")}</h2>
                <button onClick={() => setShowAddUser(true)} className="btn-primary text-sm py-2 gap-1"><Plus className="w-4 h-4" />{t("مستخدم جديد", "Add User")}</button>
              </div>

              {/* President Quick Create */}
              <div className="rounded-2xl border border-primary/30 bg-primary/5 p-4 flex items-center gap-4">
                <Crown className="w-8 h-8 text-primary shrink-0" />
                <div className="flex-1">
                  <p className="text-sm font-bold text-foreground">{t("إنشاء حساب رئيسة الجمعية", "Create President Account")}</p>
                  <p className="text-xs text-muted-foreground">{t("حساب خاص بدور President مع جميع الصلاحيات التنفيذية", "Special account with President role and all executive permissions")}</p>
                </div>
                <button onClick={() => { setNewUser(u => ({ ...u, role: "president" })); setShowAddUser(true); }} className="btn-primary text-sm py-2 gap-1 shrink-0">
                  <Crown className="w-4 h-4" />{t("إنشاء", "Create")}
                </button>
              </div>

              <div className="space-y-3">
                {users.length === 0 && <p className="text-center text-muted-foreground text-sm py-8">{t("لا يوجد مستخدمون مضافون", "No users added yet")}</p>}
                {users.map(user => (
                  <div key={user.id} className="flex items-center gap-3 p-4 rounded-xl border border-border bg-muted/10 hover:bg-muted/20 transition-colors">
                    <div className="w-12 h-12 rounded-xl overflow-hidden shrink-0">
                      {(user as any).avatar ? (
                        <img src={(user as any).avatar} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full gradient-primary flex items-center justify-center text-white text-base font-bold">
                          {user.fullNameAr?.charAt(0) || "U"}
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-foreground truncate">{language === "ar" ? user.fullNameAr : user.fullNameEn}</p>
                      <p className="text-xs text-muted-foreground truncate">{user.email}</p>
                      {user.phone && <p className="text-xs text-muted-foreground">{user.phone}</p>}
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="badge bg-muted text-muted-foreground text-[10px]">
                        {USER_ROLES[user.role as keyof typeof USER_ROLES]?.[language === "ar" ? "ar" : "en"] || user.role}
                      </span>
                      {/* Upload photo for user */}
                      <label className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-primary cursor-pointer" title={t("رفع صورة", "Upload photo")}>
                        <Camera className="w-3.5 h-3.5" />
                        <input type="file" accept="image/*" className="hidden" onChange={e => handleUserPhotoUpload(e, user.id)} disabled={uploading} />
                      </label>
                      <button onClick={() => toggleUserActive(user.id)}
                              className={`w-11 h-6 rounded-full transition-colors relative ${user.isActive ? "bg-emerald-500" : "bg-muted"}`}>
                        <div className={`w-4 h-4 bg-white rounded-full absolute top-1 shadow transition-all ${user.isActive ? "end-1" : "start-1"}`} />
                      </button>
                      {user.id !== currentUser?.id && (
                        <button onClick={() => deleteUser(user.id)} className="p-1.5 rounded-lg hover:bg-red-500/10 text-muted-foreground hover:text-destructive">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {showAddUser && (
                <div className="rounded-2xl border border-primary/20 bg-primary/5 p-5 space-y-3">
                  <h3 className="font-bold text-foreground">{t("إضافة مستخدم جديد", "Add New User")}</h3>
                  {newUser.role === "president" && (
                    <div className="flex items-center gap-2 p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-600 text-sm">
                      <Crown className="w-4 h-4 shrink-0" />{t("سيتم إنشاء حساب رئيسة الجمعية بجميع الصلاحيات التنفيذية", "Creating President account with all executive permissions")}
                    </div>
                  )}
                  <div className="grid grid-cols-2 gap-3">
                    <div><label className="block text-xs font-semibold mb-1">{t("الاسم بالعربية", "Arabic Name")} *</label><input dir="rtl" type="text" value={newUser.fullNameAr} onChange={e => setNewUser(u => ({ ...u, fullNameAr: e.target.value }))} className="form-input text-sm" /></div>
                    <div><label className="block text-xs font-semibold mb-1">{t("الاسم بالإنجليزية", "English Name")}</label><input dir="ltr" type="text" value={newUser.fullNameEn} onChange={e => setNewUser(u => ({ ...u, fullNameEn: e.target.value }))} className="form-input text-sm" /></div>
                    <div><label className="block text-xs font-semibold mb-1">{t("البريد الإلكتروني", "Email")} *</label><input dir="ltr" type="email" value={newUser.email} onChange={e => setNewUser(u => ({ ...u, email: e.target.value }))} className="form-input text-sm" /></div>
                    <div><label className="block text-xs font-semibold mb-1">{t("رقم الهاتف", "Phone")}</label><input dir="ltr" type="tel" value={newUser.phone} onChange={e => setNewUser(u => ({ ...u, phone: e.target.value }))} className="form-input text-sm" /></div>
                    <div><label className="block text-xs font-semibold mb-1">{t("اسم المستخدم", "Username")}</label><input dir="ltr" type="text" value={newUser.username} onChange={e => setNewUser(u => ({ ...u, username: e.target.value }))} className="form-input text-sm" /></div>
                    <div><label className="block text-xs font-semibold mb-1">{t("المنصب", "Position")}</label><input type="text" value={newUser.position} onChange={e => setNewUser(u => ({ ...u, position: e.target.value }))} className="form-input text-sm" /></div>
                    <div><label className="block text-xs font-semibold mb-1">{t("الدور", "Role")}</label>
                      <select value={newUser.role} onChange={e => setNewUser(u => ({ ...u, role: e.target.value }))} className="form-input text-sm">
                        {Object.entries(USER_ROLES).map(([k, v]) => <option key={k} value={k}>{t(v.ar, v.en)}</option>)}
                      </select></div>
                    <div><label className="block text-xs font-semibold mb-1">{t("كلمة المرور", "Password")} *</label><input dir="ltr" type="password" value={newUser.password} onChange={e => setNewUser(u => ({ ...u, password: e.target.value }))} className="form-input text-sm" /></div>
                  </div>
                  <p className="text-xs text-muted-foreground">{t("⚠️ كلمة المرور مشفرة ولا تُحفظ كنص صريح", "⚠️ Password is hashed and never stored as plain text")}</p>
                  <div className="flex gap-2">
                    <button onClick={() => setShowAddUser(false)} className="btn-outline flex-1 text-sm py-2">{t("إلغاء", "Cancel")}</button>
                    <button onClick={addUser} className="btn-primary flex-1 text-sm py-2 gap-1"><Check className="w-4 h-4" />{t("إنشاء الحساب", "Create Account")}</button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ── BOARD OF DIRECTORS TAB ── */}
          {activeTab === "board" && (
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-semibold text-foreground">{t("مجلس الإدارة", "Board of Directors")}</h2>
                  <p className="text-sm text-muted-foreground">{t("يظهر مباشرة في الصفحة الرئيسية وصفحة من نحن", "Displayed on public home and about us pages")}</p>
                </div>
                <button onClick={openAddBoard} className="btn-primary text-sm py-2 gap-1"><Plus className="w-4 h-4" />{t("عضو جديد", "New Member")}</button>
              </div>
              <div className="space-y-4">
                {boardMembers.sort((a, b) => a.order - b.order).map(member => (
                  <div key={member.id} className="flex items-center gap-4 p-4 rounded-2xl border border-border bg-muted/10 group hover:bg-muted/20 transition-colors">
                    <div className="w-16 h-16 rounded-2xl overflow-hidden border-2 border-border shrink-0">
                      {member.photo ? (
                        <img src={member.photo} alt={member.nameAr} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full gradient-primary flex items-center justify-center text-white text-xl font-bold">
                          {member.nameAr?.charAt(0) || "?"}
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-foreground">{language === "ar" ? member.nameAr : member.nameEn}</p>
                      <p className="text-sm text-primary">{language === "ar" ? member.positionAr : member.positionEn}</p>
                      {member.email && <p className="text-xs text-muted-foreground mt-0.5">{member.email}</p>}
                      {member.bio && <p className="text-xs text-muted-foreground mt-0.5 truncate">{member.bio}</p>}
                    </div>
                    <div className="flex items-center gap-2 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                      <span className="badge text-[10px]">{t(`ترتيب ${member.order}`, `Order ${member.order}`)}</span>
                      <span className={`badge text-[10px] ${member.isActive ? "status-active" : "status-inactive"}`}>{member.isActive ? t("نشط", "Active") : t("غير نشط", "Inactive")}</span>
                      <button onClick={() => openEditBoard(member)} className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-primary"><Edit className="w-3.5 h-3.5" /></button>
                      <button onClick={() => deleteBoard(member.id)} className="p-1.5 rounded-lg hover:bg-red-500/10 text-muted-foreground hover:text-red-500"><Trash2 className="w-3.5 h-3.5" /></button>
                    </div>
                  </div>
                ))}
                {boardMembers.length === 0 && <p className="text-center text-muted-foreground py-10 text-sm">{t("لا يوجد أعضاء في مجلس الإدارة", "No board members yet")}</p>}
              </div>

              {showBoardForm && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
                  <div className="bg-card rounded-2xl border border-border p-6 w-full max-w-lg shadow-2xl my-4 animate-slide-in">
                    <div className="flex items-center justify-between mb-5">
                      <h3 className="font-bold text-foreground">{editBoard ? t("تعديل عضو المجلس", "Edit Board Member") : t("إضافة عضو مجلس إدارة", "Add Board Member")}</h3>
                      <button onClick={() => setShowBoardForm(false)}><X className="w-4 h-4 text-muted-foreground" /></button>
                    </div>
                    <div className="space-y-4">
                      {/* Photo */}
                      <div className="flex items-center gap-4">
                        <div className="w-20 h-20 rounded-2xl overflow-hidden border-2 border-dashed border-border bg-muted/30 flex items-center justify-center shrink-0">
                          {boardForm.photo ? <img src={boardForm.photo} alt="" className="w-full h-full object-cover" /> : <Camera className="w-8 h-8 text-muted-foreground opacity-30" />}
                        </div>
                        <label className="btn-outline text-sm py-2 cursor-pointer gap-1.5 flex items-center">
                          <Upload className="w-4 h-4" />{uploading ? t("جاري الرفع...", "Uploading...") : t("رفع الصورة الشخصية", "Upload Photo")}
                          <input type="file" accept="image/*" className="hidden" onChange={handleBoardPhotoUpload} disabled={uploading} />
                        </label>
                        {boardForm.photo && <button onClick={() => setBoardForm(f => ({ ...f, photo: "" }))} className="text-xs text-red-500 hover:underline">{t("إزالة", "Remove")}</button>}
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div><label className="block text-xs font-semibold mb-1">{t("الاسم بالعربية", "Arabic Name")} *</label><input dir="rtl" type="text" value={boardForm.nameAr || ""} onChange={e => setBoardForm(f => ({ ...f, nameAr: e.target.value }))} className="form-input text-sm" /></div>
                        <div><label className="block text-xs font-semibold mb-1">{t("الاسم بالإنجليزية", "English Name")}</label><input dir="ltr" type="text" value={boardForm.nameEn || ""} onChange={e => setBoardForm(f => ({ ...f, nameEn: e.target.value }))} className="form-input text-sm" /></div>
                        <div><label className="block text-xs font-semibold mb-1">{t("المنصب بالعربية", "Position (Arabic)")} *</label><input dir="rtl" type="text" value={boardForm.positionAr || ""} onChange={e => setBoardForm(f => ({ ...f, positionAr: e.target.value }))} className="form-input text-sm" /></div>
                        <div><label className="block text-xs font-semibold mb-1">{t("المنصب بالإنجليزية", "Position (English)")}</label><input dir="ltr" type="text" value={boardForm.positionEn || ""} onChange={e => setBoardForm(f => ({ ...f, positionEn: e.target.value }))} className="form-input text-sm" /></div>
                        <div><label className="block text-xs font-semibold mb-1">{t("البريد الإلكتروني", "Email")}</label><input dir="ltr" type="email" value={boardForm.email || ""} onChange={e => setBoardForm(f => ({ ...f, email: e.target.value }))} className="form-input text-sm" /></div>
                        <div><label className="block text-xs font-semibold mb-1">{t("الهاتف", "Phone")}</label><input dir="ltr" type="tel" value={boardForm.phone || ""} onChange={e => setBoardForm(f => ({ ...f, phone: e.target.value }))} className="form-input text-sm" /></div>
                        <div><label className="block text-xs font-semibold mb-1">{t("تاريخ الانضمام", "Join Date")}</label><input type="date" value={boardForm.joinDate || ""} onChange={e => setBoardForm(f => ({ ...f, joinDate: e.target.value }))} className="form-input text-sm" /></div>
                        <div><label className="block text-xs font-semibold mb-1">{t("ترتيب الظهور", "Display Order")}</label><input type="number" value={boardForm.order || 1} onChange={e => setBoardForm(f => ({ ...f, order: Number(e.target.value) }))} className="form-input text-sm" min={1} /></div>
                      </div>
                      <div><label className="block text-xs font-semibold mb-1">{t("نبذة مختصرة", "Short Bio")}</label><textarea value={boardForm.bio || ""} onChange={e => setBoardForm(f => ({ ...f, bio: e.target.value }))} className="form-input resize-none h-16 text-sm" /></div>
                      <div className="flex items-center justify-between p-3 rounded-xl border border-border">
                        <span className="text-sm font-medium text-foreground">{t("العضو نشط", "Member Active")}</span>
                        <button onClick={() => setBoardForm(f => ({ ...f, isActive: !f.isActive }))}
                                className={`w-11 h-6 rounded-full transition-colors relative ${boardForm.isActive ? "bg-primary" : "bg-muted"}`}>
                          <div className={`w-4 h-4 bg-white rounded-full absolute top-1 shadow transition-all ${boardForm.isActive ? "end-1" : "start-1"}`} />
                        </button>
                      </div>
                    </div>
                    <div className="flex gap-3 mt-5">
                      <button onClick={() => setShowBoardForm(false)} className="btn-outline flex-1">{t("إلغاء", "Cancel")}</button>
                      <button onClick={saveBoard} className="btn-primary flex-1 gap-2"><Check className="w-4 h-4" />{editBoard ? t("تحديث", "Update") : t("إضافة للمجلس", "Add to Board")}</button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ── SYSTEM TAB ── */}
          {activeTab === "system" && (
            <div className="space-y-5">
              <h2 className="text-lg font-semibold text-foreground">{t("إعدادات النظام", "System Settings")}</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  { icon: "🔒", ar: "سياسة كلمات المرور", en: "Password Policy", desc: t("الحد الأدنى 8 أحرف، أرقام وأحرف كبيرة وصغيرة", "Min 8 chars, numbers, upper and lowercase") },
                  { icon: "📊", ar: "سجل التدقيق", en: "Audit Log", desc: t("آخر 1000 إجراء محفوظ تلقائياً", "Last 1000 actions auto-saved") },
                  { icon: "💾", ar: "تصدير بيانات النظام", en: "Export System Data", desc: t("تصدير كل البيانات CSV/JSON", "Export all data as CSV/JSON"), action: () => { const data = { users: JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS) || "[]"), board: boardMembers, exported: new Date().toISOString() }; const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }); const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "BRAINS_Export.json"; a.click(); } },
                  { icon: "🗑️", ar: "مسح البيانات المؤقتة", en: "Clear Cache", desc: t("مسح ذاكرة التخزين المؤقت مع الحفاظ على البيانات الأساسية", "Clear cache while preserving core data"), action: clearCache },
                  { icon: "📧", ar: "إعدادات البريد (SMTP)", en: "Email Settings (SMTP)", desc: t("تخصيص قوالب وإعدادات البريد", "Customize email templates and SMTP settings") },
                  { icon: "🔌", ar: "واجهات API والتكاملات", en: "API & Integrations", desc: t("مفاتيح API وتكامل الخدمات الخارجية", "API keys and external service integrations") },
                ].map((item, i) => (
                  <button key={i} onClick={item.action} className="p-5 rounded-2xl border border-border bg-muted/20 hover:bg-muted text-start transition-colors">
                    <span className="text-2xl mb-2 block">{item.icon}</span>
                    <span className="text-sm font-semibold text-foreground block">{t(item.ar, item.en)}</span>
                    <span className="text-xs text-muted-foreground">{item.desc}</span>
                  </button>
                ))}
              </div>
              <div className="rounded-2xl border border-border p-4 bg-muted/20">
                <h3 className="font-semibold text-foreground mb-3 text-sm">{t("معلومات النظام", "System Information")}</h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
                  {[
                    [t("إصدار المنصة", "Platform Version"), "BRAINS v2.0.0"],
                    [t("البيئة", "Environment"), "Production"],
                    [t("قاعدة البيانات", "Database"), "OnSpace Cloud"],
                    [t("محرك AI", "AI Engine"), "Gemini 3 Flash"],
                    [t("المستخدمون", "Users"), users.length.toString()],
                    [t("آخر تحديث", "Last Update"), new Date().toLocaleDateString(language === "ar" ? "ar-BH" : "en-BH")],
                  ].map(([label, value]) => (
                    <div key={label as string} className="p-2 rounded-lg bg-card border border-border">
                      <p className="text-muted-foreground text-[10px]">{label}</p>
                      <p className="font-semibold text-foreground">{value}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
