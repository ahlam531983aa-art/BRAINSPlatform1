import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import {
  User, Mail, Phone, MapPin, Briefcase, BookOpen, Lightbulb, Award,
  Calendar, Share2, Copy, Check, Edit, Upload, ExternalLink,
  Star, TrendingUp, Download, QrCode, Shield, Clock, Activity
} from "lucide-react";
import { useApp } from "@/contexts/AppContext";
import { STORAGE_KEYS } from "@/constants";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_ANON_KEY);

interface MemberProfile {
  id: string;
  fullNameAr: string;
  fullNameEn?: string;
  username?: string;
  email: string;
  phone?: string;
  avatar?: string;
  role: string;
  membershipType?: string;
  membershipStatus?: string;
  institution?: string;
  position?: string;
  city?: string;
  country?: string;
  bio?: string;
  website?: string;
  linkedin?: string;
  researchFields?: string[];
  achievements?: Achievement[];
  createdAt: string;
  membershipExpiry?: string;
}

interface Achievement {
  id: string;
  title: string;
  description?: string;
  date: string;
  type: "award" | "publication" | "patent" | "certificate" | "other";
  icon?: string;
}

interface ActivityLog {
  id: string;
  action: string;
  date: string;
  description?: string;
}

function getActivityLog(userId: string): ActivityLog[] {
  try {
    const auditLog = JSON.parse(localStorage.getItem(STORAGE_KEYS.AUDIT_LOG) || "[]");
    return auditLog
      .filter((log: any) => log.userId === userId)
      .slice(0, 10)
      .map((log: any, i: number) => ({
        id: log.id || `act_${i}`,
        action: log.action || "SYSTEM",
        date: log.timestamp || new Date().toISOString(),
        description: log.details || log.entityName || "",
      }));
  } catch { return []; }
}

const ACHIEVEMENT_ICONS: Record<string, string> = {
  award: "🏆",
  publication: "📚",
  patent: "💡",
  certificate: "🎓",
  other: "⭐",
};

export default function MemberProfilePage() {
  const { id } = useParams<{ id: string }>();
  const { t, language, currentUser } = useApp();
  const [member, setMember] = useState<MemberProfile | null>(null);
  const [papers, setPapers] = useState<any[]>([]);
  const [inventions, setInventions] = useState<any[]>([]);
  const [certificates, setCertificates] = useState<any[]>([]);
  const [activity, setActivity] = useState<ActivityLog[]>([]);
  const [editMode, setEditMode] = useState(false);
  const [editForm, setEditForm] = useState<Partial<MemberProfile>>({});
  const [uploading, setUploading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<"overview" | "research" | "achievements" | "activity">("overview");
  const [newAchievement, setNewAchievement] = useState<Partial<Achievement>>({});
  const [showAddAchievement, setShowAddAchievement] = useState(false);

  const isOwn = currentUser?.id === id || !id;
  const profileId = id || currentUser?.id;

  useEffect(() => {
    if (!profileId) return;

    // Load member
    const members = JSON.parse(localStorage.getItem(STORAGE_KEYS.MEMBERS_DATA) || "[]");
    const users = JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS) || "[]");
    const found = members.find((m: any) => m.id === profileId) ||
                  users.find((u: any) => u.id === profileId);
    if (found) {
      setMember(found);
      setEditForm(found);
    }

    // Load related research
    const allPapers = JSON.parse(localStorage.getItem(STORAGE_KEYS.RESEARCHERS_DATA + "_papers") || "[]");
    setPapers(allPapers.filter((p: any) =>
      p.leadResearcher?.includes(found?.fullNameAr || "") ||
      p.researcherIds?.includes(profileId)
    ).slice(0, 5));

    // Load related inventions
    const allInventors = JSON.parse(localStorage.getItem(STORAGE_KEYS.INVENTORS_DATA) || "[]");
    setInventions(allInventors.filter((inv: any) => inv.memberId === profileId).slice(0, 5));

    // Load certificates from localStorage
    const certs = JSON.parse(localStorage.getItem("brains_user_certificates_" + profileId) || "[]");
    setCertificates(certs);

    // Load activity
    setActivity(getActivityLog(profileId));
  }, [profileId]);

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !member) return;
    setUploading(true);
    try {
      const path = `members/avatars/${member.id}.${file.name.split(".").pop()}`;
      const { error } = await supabase.storage.from("brains-files").upload(path, file, { upsert: true });
      if (!error) {
        const { data } = supabase.storage.from("brains-files").getPublicUrl(path);
        const updatedMember = { ...member, avatar: data.publicUrl };
        setMember(updatedMember);
        setEditForm(f => ({ ...f, avatar: data.publicUrl }));
        saveMember(updatedMember);
      }
    } finally { setUploading(false); }
  };

  const saveMember = (updated: MemberProfile) => {
    const members = JSON.parse(localStorage.getItem(STORAGE_KEYS.MEMBERS_DATA) || "[]");
    const updatedMembers = members.map((m: any) => m.id === updated.id ? updated : m);
    if (!updatedMembers.find((m: any) => m.id === updated.id)) updatedMembers.push(updated);
    localStorage.setItem(STORAGE_KEYS.MEMBERS_DATA, JSON.stringify(updatedMembers));

    const users = JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS) || "[]");
    const updatedUsers = users.map((u: any) => u.id === updated.id ? { ...u, ...updated } : u);
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(updatedUsers));

    window.dispatchEvent(new Event("brains_data_changed"));
  };

  const handleSave = () => {
    if (!member) return;
    const updated = { ...member, ...editForm };
    setMember(updated);
    saveMember(updated);
    setEditMode(false);
  };

  const handleAddAchievement = () => {
    if (!newAchievement.title?.trim() || !member) return;
    const ach: Achievement = {
      id: `ach_${Date.now()}`,
      title: newAchievement.title,
      description: newAchievement.description,
      date: newAchievement.date || new Date().toISOString().split("T")[0],
      type: (newAchievement.type as any) || "other",
    };
    const updated = { ...member, achievements: [...(member.achievements || []), ach] };
    setMember(updated);
    saveMember(updated);
    setShowAddAchievement(false);
    setNewAchievement({});
  };

  const handleDeleteAchievement = (achId: string) => {
    if (!member) return;
    const updated = { ...member, achievements: (member.achievements || []).filter(a => a.id !== achId) };
    setMember(updated);
    saveMember(updated);
  };

  const shareProfile = () => {
    const url = `${window.location.origin}/profile/${profileId}`;
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!member) {
    return (
      <div className="flex items-center justify-center min-h-64">
        <div className="text-center text-muted-foreground">
          <User className="w-12 h-12 mx-auto mb-3 opacity-20" />
          <p className="font-semibold">{t("لم يتم العثور على الملف الشخصي", "Profile not found")}</p>
          <Link to="/members" className="text-primary text-sm mt-2 inline-block hover:underline">{t("عودة للأعضاء", "Back to Members")}</Link>
        </div>
      </div>
    );
  }

  const displayName = language === "ar" ? member.fullNameAr : (member.fullNameEn || member.fullNameAr);
  const profileUrl = `${window.location.origin}/profile/${member.id}`;

  return (
    <div className="space-y-6 animate-slide-in">
      {/* Hero Banner */}
      <div className="rounded-2xl overflow-hidden border border-border">
        {/* Cover */}
        <div className="h-36 relative" style={{ background: "linear-gradient(135deg, #071428 0%, #0d1f42 50%, #0a2040 100%)" }}>
          <div className="absolute inset-0 opacity-20" style={{ backgroundImage: "radial-gradient(circle at 20% 50%, #1B6CB5 0%, transparent 50%), radial-gradient(circle at 80% 20%, #0694A2 0%, transparent 40%)" }} />
        </div>

        {/* Profile Info */}
        <div className="bg-card px-6 pb-6">
          <div className="flex flex-col sm:flex-row gap-4 sm:items-end -mt-12">
            {/* Avatar */}
            <div className="relative shrink-0">
              <div className="w-24 h-24 rounded-2xl border-4 border-card bg-primary/10 overflow-hidden shadow-xl">
                {member.avatar ? (
                  <img src={member.avatar} alt={displayName} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-3xl font-bold text-primary">
                    {displayName.charAt(0)}
                  </div>
                )}
              </div>
              {isOwn && (
                <label className="absolute -bottom-1 -end-1 w-7 h-7 rounded-full bg-primary flex items-center justify-center cursor-pointer shadow-lg hover:opacity-90 transition-opacity">
                  {uploading ? <div className="w-3 h-3 border border-white/30 border-t-white rounded-full animate-spin" /> : <Upload className="w-3 h-3 text-white" />}
                  <input type="file" accept="image/*" className="hidden" onChange={handleAvatarUpload} disabled={uploading} />
                </label>
              )}
            </div>

            {/* Name & Info */}
            <div className="flex-1 min-w-0 mt-4 sm:mt-0">
              {editMode ? (
                <div className="grid grid-cols-2 gap-2 mb-2">
                  <input dir="rtl" type="text" value={editForm.fullNameAr || ""} onChange={e => setEditForm(f => ({ ...f, fullNameAr: e.target.value }))} className="form-input text-sm py-2" placeholder={t("الاسم بالعربية", "Arabic Name")} />
                  <input dir="ltr" type="text" value={editForm.fullNameEn || ""} onChange={e => setEditForm(f => ({ ...f, fullNameEn: e.target.value }))} className="form-input text-sm py-2" placeholder="English Name" />
                </div>
              ) : (
                <h1 className="text-xl font-bold text-foreground">{displayName}</h1>
              )}
              {editMode ? (
                <input dir="ltr" type="text" value={editForm.position || ""} onChange={e => setEditForm(f => ({ ...f, position: e.target.value }))} className="form-input text-sm py-1.5" placeholder={t("المنصب / الوظيفة", "Position / Job Title")} />
              ) : (
                <p className="text-muted-foreground text-sm">{member.position || t("عضو", "Member")}</p>
              )}
              <div className="flex flex-wrap gap-2 mt-1.5">
                {member.membershipType && <span className="badge bg-primary/10 text-primary text-xs">{member.membershipType}</span>}
                {member.role && <span className="badge bg-muted text-muted-foreground text-xs">{member.role}</span>}
                {member.membershipStatus === "active" && <span className="badge status-active text-xs">{t("نشط", "Active")}</span>}
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-2 shrink-0">
              {isOwn && !editMode && (
                <button onClick={() => setEditMode(true)} className="btn-outline text-sm py-2 gap-1">
                  <Edit className="w-4 h-4" />{t("تعديل", "Edit")}
                </button>
              )}
              {isOwn && editMode && (
                <>
                  <button onClick={() => setEditMode(false)} className="btn-outline text-sm py-2">{t("إلغاء", "Cancel")}</button>
                  <button onClick={handleSave} className="btn-primary text-sm py-2 gap-1"><Check className="w-4 h-4" />{t("حفظ", "Save")}</button>
                </>
              )}
              <button onClick={shareProfile} className="btn-outline text-sm py-2 gap-1">
                {copied ? <Check className="w-4 h-4 text-emerald-500" /> : <Share2 className="w-4 h-4" />}
                {t("مشاركة", "Share")}
              </button>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-5 pt-5 border-t border-border">
            {[
              { label: t("أبحاث", "Papers"), value: papers.length, icon: BookOpen, color: "text-blue-500" },
              { label: t("اختراعات", "Inventions"), value: inventions.length, icon: Lightbulb, color: "text-amber-500" },
              { label: t("إنجازات", "Achievements"), value: (member.achievements || []).length, icon: Award, color: "text-purple-500" },
              { label: t("شهادات", "Certificates"), value: certificates.length, icon: Star, color: "text-emerald-500" },
            ].map(stat => (
              <div key={stat.label} className="text-center">
                <stat.icon className={`w-5 h-5 mx-auto mb-1 ${stat.color}`} />
                <p className="text-xl font-bold text-foreground">{stat.value}</p>
                <p className="text-xs text-muted-foreground">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 overflow-x-auto">
        {([
          { key: "overview", ar: "نظرة عامة", en: "Overview" },
          { key: "research", ar: "أبحاث واختراعات", en: "Research & Inventions" },
          { key: "achievements", ar: "الإنجازات", en: "Achievements" },
          { key: "activity", ar: "سجل النشاط", en: "Activity Log" },
        ] as const).map(tab => (
          <button key={tab.key} onClick={() => setActiveTab(tab.key)}
                  className={`px-4 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${activeTab === tab.key ? "bg-primary text-white shadow-lg shadow-primary/20" : "bg-card border border-border text-muted-foreground hover:bg-muted"}`}>
            {t(tab.ar, tab.en)}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === "overview" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            {/* Bio */}
            <div className="rounded-2xl border border-border bg-card p-5">
              <h3 className="font-semibold text-foreground mb-3">{t("نبذة شخصية", "About")}</h3>
              {editMode ? (
                <textarea dir="rtl" value={editForm.bio || ""} onChange={e => setEditForm(f => ({ ...f, bio: e.target.value }))} className="form-input resize-none h-24 text-sm w-full" placeholder={t("اكتب نبذة عنك...", "Write about yourself...")} />
              ) : (
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {member.bio || t("لم تتم إضافة نبذة شخصية بعد.", "No bio added yet.")}
                </p>
              )}
            </div>

            {/* Contact Info */}
            <div className="rounded-2xl border border-border bg-card p-5">
              <h3 className="font-semibold text-foreground mb-4">{t("معلومات التواصل", "Contact Information")}</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {editMode ? (
                  <>
                    <div><label className="block text-xs font-semibold mb-1">{t("البريد الإلكتروني", "Email")}</label><input dir="ltr" type="email" value={editForm.email || ""} onChange={e => setEditForm(f => ({ ...f, email: e.target.value }))} className="form-input text-sm" /></div>
                    <div><label className="block text-xs font-semibold mb-1">{t("الهاتف", "Phone")}</label><input dir="ltr" type="tel" value={editForm.phone || ""} onChange={e => setEditForm(f => ({ ...f, phone: e.target.value }))} className="form-input text-sm" /></div>
                    <div><label className="block text-xs font-semibold mb-1">{t("المؤسسة", "Institution")}</label><input type="text" value={editForm.institution || ""} onChange={e => setEditForm(f => ({ ...f, institution: e.target.value }))} className="form-input text-sm" /></div>
                    <div><label className="block text-xs font-semibold mb-1">{t("المدينة", "City")}</label><input type="text" value={editForm.city || ""} onChange={e => setEditForm(f => ({ ...f, city: e.target.value }))} className="form-input text-sm" /></div>
                    <div><label className="block text-xs font-semibold mb-1">{t("الموقع الإلكتروني", "Website")}</label><input dir="ltr" type="url" value={editForm.website || ""} onChange={e => setEditForm(f => ({ ...f, website: e.target.value }))} className="form-input text-sm" /></div>
                    <div><label className="block text-xs font-semibold mb-1">LinkedIn</label><input dir="ltr" type="text" value={editForm.linkedin || ""} onChange={e => setEditForm(f => ({ ...f, linkedin: e.target.value }))} className="form-input text-sm" /></div>
                  </>
                ) : (
                  [
                    { icon: Mail, label: t("البريد", "Email"), val: member.email },
                    { icon: Phone, label: t("الهاتف", "Phone"), val: member.phone },
                    { icon: Briefcase, label: t("المؤسسة", "Institution"), val: member.institution },
                    { icon: MapPin, label: t("المدينة", "City"), val: member.city },
                    { icon: ExternalLink, label: t("الموقع", "Website"), val: member.website },
                  ].filter(r => r.val).map(row => (
                    <div key={row.label} className="flex items-center gap-2 text-sm">
                      <row.icon className="w-4 h-4 text-muted-foreground shrink-0" />
                      <div>
                        <p className="text-[10px] text-muted-foreground">{row.label}</p>
                        <p className="text-xs text-foreground">{row.val}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Research Fields */}
            <div className="rounded-2xl border border-border bg-card p-5">
              <h3 className="font-semibold text-foreground mb-3">{t("مجالات الاهتمام البحثي", "Research Fields")}</h3>
              {editMode ? (
                <input type="text" value={(editForm.researchFields || []).join(", ")} onChange={e => setEditForm(f => ({ ...f, researchFields: e.target.value.split(",").map(s => s.trim()).filter(Boolean) }))} className="form-input text-sm" placeholder={t("الذكاء الاصطناعي، هندسة البرمجيات، ...", "AI, Software Engineering, ...")} />
              ) : (
                <div className="flex flex-wrap gap-2">
                  {(member.researchFields || []).map(f => (
                    <span key={f} className="px-3 py-1.5 rounded-full bg-primary/10 text-primary text-xs font-medium border border-primary/20">{f}</span>
                  ))}
                  {!(member.researchFields || []).length && <p className="text-xs text-muted-foreground">{t("لم تتم إضافة مجالات بحثية", "No research fields added")}</p>}
                </div>
              )}
            </div>
          </div>

          {/* Side Panel */}
          <div className="space-y-4">
            {/* Public Profile Link */}
            <div className="rounded-2xl border border-border bg-card p-5">
              <h3 className="font-semibold text-foreground mb-3 flex items-center gap-2">
                <Share2 className="w-4 h-4 text-primary" />{t("رابط الملف العام", "Public Profile Link")}
              </h3>
              <div className="flex items-center gap-2 p-2 rounded-xl bg-muted text-xs font-mono text-muted-foreground break-all">
                <span className="flex-1 truncate">{profileUrl}</span>
                <button onClick={shareProfile} className="shrink-0 p-1 rounded hover:bg-card">
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            {/* Membership Card */}
            <div className="rounded-2xl border border-primary/20 bg-gradient-to-br from-primary/10 to-teal-500/5 p-5">
              <h3 className="font-semibold text-foreground mb-3 flex items-center gap-2">
                <Shield className="w-4 h-4 text-primary" />{t("تفاصيل العضوية", "Membership Details")}
              </h3>
              <div className="space-y-2 text-xs">
                <div className="flex justify-between"><span className="text-muted-foreground">{t("النوع", "Type")}</span><span className="font-semibold text-foreground">{member.membershipType || t("عضو", "Member")}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">{t("الحالة", "Status")}</span><span className={`font-semibold ${member.membershipStatus === "active" ? "text-emerald-500" : "text-amber-500"}`}>{member.membershipStatus === "active" ? t("نشط", "Active") : t("معلق", "Pending")}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">{t("تاريخ الانضمام", "Joined")}</span><span className="font-semibold text-foreground">{member.createdAt ? new Date(member.createdAt).toLocaleDateString() : "—"}</span></div>
                {member.membershipExpiry && <div className="flex justify-between"><span className="text-muted-foreground">{t("انتهاء العضوية", "Expiry")}</span><span className="font-semibold text-foreground">{new Date(member.membershipExpiry).toLocaleDateString()}</span></div>}
              </div>
              <Link to="/membership-card" className="btn-primary w-full text-xs py-2 mt-3 gap-1.5 flex items-center justify-center">
                <QrCode className="w-3.5 h-3.5" />{t("عرض البطاقة الرقمية", "View Digital Card")}
              </Link>
            </div>
          </div>
        </div>
      )}

      {activeTab === "research" && (
        <div className="space-y-4">
          {papers.length > 0 && (
            <div>
              <h3 className="font-semibold text-foreground mb-3 flex items-center gap-2"><BookOpen className="w-5 h-5 text-purple-500" />{t("الأبحاث المرتبطة", "Related Research")}</h3>
              <div className="space-y-3">
                {papers.map(paper => (
                  <div key={paper.id} className="rounded-2xl border border-border bg-card p-4">
                    <h4 className="font-semibold text-foreground text-sm">{paper.titleAr || paper.titleEn}</h4>
                    <p className="text-xs text-muted-foreground mt-1">{paper.field} · {paper.year}</p>
                    <span className={`badge text-xs mt-2 inline-block ${paper.status === "published" ? "status-active" : "status-pending"}`}>{paper.status}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
          {inventions.length > 0 && (
            <div>
              <h3 className="font-semibold text-foreground mb-3 flex items-center gap-2"><Lightbulb className="w-5 h-5 text-amber-500" />{t("الاختراعات", "Inventions")}</h3>
              <div className="space-y-3">
                {inventions.map(inv => (
                  <div key={inv.id} className="rounded-2xl border border-border bg-card p-4">
                    <h4 className="font-semibold text-foreground text-sm">{inv.name || inv.nameEn}</h4>
                    <p className="text-xs text-muted-foreground mt-1">{inv.specialization}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
          {papers.length === 0 && inventions.length === 0 && (
            <div className="text-center py-12 text-muted-foreground">
              <BookOpen className="w-12 h-12 mx-auto mb-3 opacity-20" />
              <p className="font-semibold">{t("لا توجد أبحاث أو اختراعات مرتبطة بعد", "No linked research or inventions yet")}</p>
            </div>
          )}
        </div>
      )}

      {activeTab === "achievements" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-foreground">{t("الإنجازات والجوائز", "Achievements & Awards")}</h3>
            {isOwn && <button onClick={() => setShowAddAchievement(true)} className="btn-primary text-sm py-2 gap-1"><Award className="w-4 h-4" />{t("إضافة إنجاز", "Add Achievement")}</button>}
          </div>

          {showAddAchievement && (
            <div className="rounded-2xl border border-primary/30 bg-primary/5 p-4 space-y-3">
              <h4 className="font-semibold text-sm">{t("إضافة إنجاز جديد", "Add New Achievement")}</h4>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="text-xs font-semibold mb-1 block">{t("العنوان", "Title")} *</label><input type="text" value={newAchievement.title || ""} onChange={e => setNewAchievement(a => ({ ...a, title: e.target.value }))} className="form-input text-sm" /></div>
                <div><label className="text-xs font-semibold mb-1 block">{t("النوع", "Type")}</label>
                  <select value={newAchievement.type || "other"} onChange={e => setNewAchievement(a => ({ ...a, type: e.target.value as any }))} className="form-input text-sm">
                    <option value="award">{t("جائزة", "Award")}</option>
                    <option value="publication">{t("نشر علمي", "Publication")}</option>
                    <option value="patent">{t("براءة اختراع", "Patent")}</option>
                    <option value="certificate">{t("شهادة", "Certificate")}</option>
                    <option value="other">{t("أخرى", "Other")}</option>
                  </select>
                </div>
              </div>
              <div><label className="text-xs font-semibold mb-1 block">{t("التاريخ", "Date")}</label><input type="date" value={newAchievement.date || ""} onChange={e => setNewAchievement(a => ({ ...a, date: e.target.value }))} className="form-input text-sm" /></div>
              <div><label className="text-xs font-semibold mb-1 block">{t("الوصف", "Description")}</label><textarea value={newAchievement.description || ""} onChange={e => setNewAchievement(a => ({ ...a, description: e.target.value }))} className="form-input text-sm resize-none h-16" /></div>
              <div className="flex gap-2">
                <button onClick={() => setShowAddAchievement(false)} className="btn-outline flex-1 text-sm">{t("إلغاء", "Cancel")}</button>
                <button onClick={handleAddAchievement} className="btn-primary flex-1 text-sm">{t("إضافة", "Add")}</button>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {(member.achievements || []).map(ach => (
              <div key={ach.id} className="rounded-2xl border border-border bg-card p-4 group relative">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-xl shrink-0">
                    {ACHIEVEMENT_ICONS[ach.type] || "⭐"}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-semibold text-foreground text-sm">{ach.title}</h4>
                    {ach.description && <p className="text-xs text-muted-foreground mt-0.5">{ach.description}</p>}
                    <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                      <Calendar className="w-3 h-3" />{new Date(ach.date).toLocaleDateString()}
                    </p>
                  </div>
                  {isOwn && (
                    <button onClick={() => handleDeleteAchievement(ach.id)} className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-red-500/10 text-muted-foreground hover:text-red-500 transition-all text-xs shrink-0">✕</button>
                  )}
                </div>
              </div>
            ))}
          </div>

          {(member.achievements || []).length === 0 && !showAddAchievement && (
            <div className="text-center py-12 text-muted-foreground">
              <Award className="w-12 h-12 mx-auto mb-3 opacity-20" />
              <p>{t("لا توجد إنجازات مضافة بعد", "No achievements added yet")}</p>
            </div>
          )}
        </div>
      )}

      {activeTab === "activity" && (
        <div className="space-y-3">
          <h3 className="font-semibold text-foreground">{t("سجل النشاط", "Activity Log")}</h3>
          {activity.length > 0 ? (
            <div className="rounded-2xl border border-border bg-card divide-y divide-border">
              {activity.map(log => (
                <div key={log.id} className="flex items-start gap-3 p-4">
                  <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                    <Activity className="w-4 h-4 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground">{log.action}</p>
                    {log.description && <p className="text-xs text-muted-foreground">{log.description}</p>}
                    <p className="text-xs text-muted-foreground mt-0.5 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {new Date(log.date).toLocaleString(language === "ar" ? "ar-BH" : "en-BH")}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 text-muted-foreground">
              <Activity className="w-12 h-12 mx-auto mb-3 opacity-20" />
              <p>{t("لا يوجد سجل نشاط متاح", "No activity log available")}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
