import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  Search, Plus, Download, Users, CheckCircle, Clock, XCircle,
  CreditCard, Edit, Trash2, X, Check, Eye, QrCode, Phone, Mail,
  Filter, UserCheck, UserX, RefreshCw,
  ArrowUpDown, AlertCircle, Wifi, WifiOff, Database, Upload
} from "lucide-react";
import { useApp } from "@/contexts/AppContext";
import { MEMBERSHIP_TYPES, STORAGE_KEYS } from "@/constants";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_ANON_KEY);

export interface Member {
  id: string;
  nameAr: string;
  nameEn: string;
  email: string;
  phone: string;
  type: keyof typeof MEMBERSHIP_TYPES;
  status: "active" | "pending" | "expired" | "suspended" | "rejected";
  number: string;
  expiry: string;
  joinedAt: string;
  avatar?: string;
  nationalId?: string;
  employer?: string;
  degree?: string;
  specialization?: string;
  notes?: string;
  membershipExpiry?: string;
}

// Map DB row → local Member
function dbToMember(row: any): Member {
  return {
    id: row.id,
    nameAr: row.name_ar || "",
    nameEn: row.name_en || "",
    email: row.email || "",
    phone: row.phone || "",
    type: (row.membership_type || "student") as any,
    status: (row.status || "pending") as any,
    number: row.membership_number || "",
    expiry: row.expiry_date || "",
    joinedAt: row.joined_at || new Date().toISOString().split("T")[0],
    avatar: row.avatar_url || undefined,
    nationalId: row.national_id || "",
    employer: row.employer || "",
    degree: row.degree || "",
    specialization: row.specialization || "",
    notes: row.notes || "",
    membershipExpiry: row.membership_expiry || row.expiry_date || "",
  };
}

// Map local Member → DB row
function memberToDb(m: Member) {
  return {
    name_ar: m.nameAr,
    name_en: m.nameEn || null,
    email: m.email,
    phone: m.phone || null,
    membership_type: m.type,
    status: m.status,
    membership_number: m.number,
    expiry_date: m.expiry || null,
    joined_at: m.joinedAt || new Date().toISOString().split("T")[0],
    avatar_url: m.avatar || null,
    national_id: m.nationalId || null,
    employer: m.employer || null,
    degree: m.degree || null,
    specialization: m.specialization || null,
    notes: m.notes || null,
    membership_expiry: m.membershipExpiry || m.expiry || null,
  };
}

function generateMemberNumber(type: string): string {
  const prefix = type === "institutional" ? "INST" : "BRN";
  const year = new Date().getFullYear();
  const rand = Math.floor(1000 + Math.random() * 8999);
  return `${prefix}-${year}-${rand}`;
}

const FALLBACK_MEMBERS: Member[] = [
  { id: "m1", nameAr: "د. أحمد محمد الشيخ", nameEn: "Dr. Ahmed M. Al-Sheikh", email: "ahmed.sheikh@brains.bh", phone: "+973 3311 2233", type: "researcher", status: "active", number: "BRN-2022-0001", expiry: "2026-03-15", joinedAt: "2022-03-15", employer: "جامعة البحرين", degree: "دكتوراه", specialization: "الذكاء الاصطناعي", membershipExpiry: "2026-03-15" },
  { id: "m2", nameAr: "د. فاطمة علي النعيمي", nameEn: "Dr. Fatima A. Al-Naimi", email: "fatima.naimi@brains.bh", phone: "+973 3322 4455", type: "academic", status: "active", number: "BRN-2021-0089", expiry: "2026-09-20", joinedAt: "2021-09-20", employer: "كلية الهندسة", degree: "دكتوراه", membershipExpiry: "2026-09-20" },
  { id: "m3", nameAr: "م. خالد عبدالله المطيري", nameEn: "Eng. Khalid A. Al-Mutairi", email: "khalid.mutairi@brains.bh", phone: "+973 3344 5566", type: "inventor", status: "active", number: "BRN-2021-0124", expiry: "2026-06-01", joinedAt: "2021-06-01", membershipExpiry: "2026-06-01" },
  { id: "m4", nameAr: "أحمد سعيد الزياني", nameEn: "Ahmed S. Al-Ziani", email: "ahmed.ziani@student.uob.bh", phone: "+973 3355 6677", type: "student", status: "pending", number: "BRN-2025-0412", expiry: "2026-01-10", joinedAt: "2025-01-10" },
  { id: "m5", nameAr: "سارة ناصر البلوشي", nameEn: "Sara N. Al-Balushi", email: "sara.balushi@brains.bh", phone: "+973 3366 7788", type: "researcher", status: "active", number: "BRN-2023-0221", expiry: "2026-04-15", joinedAt: "2023-04-15", membershipExpiry: "2026-04-15" },
  { id: "m6", nameAr: "شركة ابتكار البحرين", nameEn: "Bahrain Innovation Co.", email: "info@bhinnovation.bh", phone: "+973 1700 0001", type: "institutional", status: "active", number: "INST-2022-015", expiry: "2026-07-01", joinedAt: "2022-07-01" },
  { id: "m7", nameAr: "محمد علي الدوسري", nameEn: "Mohammed A. Al-Dosari", email: "m.dosari@gmail.com", phone: "+973 3377 8899", type: "student", status: "expired", number: "BRN-2023-0098", expiry: "2024-12-31", joinedAt: "2023-01-05" },
];

function getLocalMembers(): Member[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.MEMBERS_DATA);
    if (stored) return JSON.parse(stored);
    return FALLBACK_MEMBERS;
  } catch { return FALLBACK_MEMBERS; }
}

function saveLocalMembers(data: Member[]) {
  localStorage.setItem(STORAGE_KEYS.MEMBERS_DATA, JSON.stringify(data));
  window.dispatchEvent(new Event("brains_data_changed"));
}

const STATUS_CONFIG: Record<string, { ar: string; en: string; cls: string }> = {
  active:    { ar: "نشط",          en: "Active",     cls: "status-active" },
  pending:   { ar: "قيد المراجعة", en: "Pending",    cls: "status-pending" },
  expired:   { ar: "منتهية",       en: "Expired",    cls: "status-inactive" },
  suspended: { ar: "موقوف",        en: "Suspended",  cls: "status-inactive" },
  rejected:  { ar: "مرفوض",        en: "Rejected",   cls: "status-inactive" },
};

const EMPTY_FORM: Partial<Member> = {
  nameAr: "", nameEn: "", email: "", phone: "", type: "student" as any,
  status: "pending", expiry: "", nationalId: "", employer: "", degree: "", specialization: "", notes: "", avatar: ""
};

export function getMembersCount() {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.MEMBERS_DATA);
    if (!data) return 0;
    return (JSON.parse(data) as Member[]).filter(m => m.status === "active").length;
  } catch { return 0; }
}

export default function Members() {
  const { t, language } = useApp();
  const [members, setMembers] = useState<Member[]>(getLocalMembers);
  const [dbConnected, setDbConnected] = useState<boolean | null>(null);
  const [syncing, setSyncing] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterType, setFilterType] = useState("all");
  const [filterJoinDate, setFilterJoinDate] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editItem, setEditItem] = useState<Member | null>(null);
  const [viewItem, setViewItem] = useState<Member | null>(null);
  const [form, setForm] = useState<Partial<Member>>(EMPTY_FORM);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [showFilters, setShowFilters] = useState(false);
  const [sortField, setSortField] = useState<"name" | "date" | "type">("date");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");

  useEffect(() => { loadFromDB(); }, []);

  const loadFromDB = async () => {
    setSyncing(true);
    try {
      const { data, error } = await supabase.from("members").select("*").order("created_at", { ascending: false });
      if (!error && data) {
        setDbConnected(true);
        if (data.length > 0) {
          const dbMembers = data.map(dbToMember);
          setMembers(dbMembers);
          saveLocalMembers(dbMembers);
        } else {
          // Seed DB with fallback data
          const local = getLocalMembers();
          for (const m of local.slice(0, 7)) {
            await supabase.from("members").upsert({ id: m.id, ...memberToDb(m) }, { onConflict: "id" });
          }
          setMembers(local);
        }
      } else {
        setDbConnected(false);
      }
    } catch { setDbConnected(false); }
    finally { setSyncing(false); }
  };

  const toggleSelect = (id: string) => {
    const next = new Set(selected);
    if (next.has(id)) next.delete(id); else next.add(id);
    setSelected(next);
  };

  const filtered = members.filter(m => {
    const name = language === "ar" ? m.nameAr : m.nameEn;
    const matchSearch = name.toLowerCase().includes(search.toLowerCase()) ||
      m.email.toLowerCase().includes(search.toLowerCase()) ||
      m.number.toLowerCase().includes(search.toLowerCase()) ||
      (m.specialization || "").toLowerCase().includes(search.toLowerCase()) ||
      (m.employer || "").toLowerCase().includes(search.toLowerCase());
    const matchStatus = filterStatus === "all" || m.status === filterStatus;
    const matchType = filterType === "all" || m.type === filterType;
    const matchDate = !filterJoinDate || m.joinedAt >= filterJoinDate;
    return matchSearch && matchStatus && matchType && matchDate;
  }).sort((a, b) => {
    let comparison = 0;
    if (sortField === "name") comparison = (language === "ar" ? a.nameAr : a.nameEn).localeCompare(language === "ar" ? b.nameAr : b.nameEn);
    else if (sortField === "date") comparison = new Date(a.joinedAt).getTime() - new Date(b.joinedAt).getTime();
    else if (sortField === "type") comparison = a.type.localeCompare(b.type);
    return sortDir === "asc" ? comparison : -comparison;
  });

  const stats = {
    total: members.length,
    active: members.filter(m => m.status === "active").length,
    pending: members.filter(m => m.status === "pending").length,
    expired: members.filter(m => m.status === "expired").length,
    expiringSoon: members.filter(m => {
      if (m.status !== "active") return false;
      const days = (new Date(m.expiry).getTime() - Date.now()) / (1000 * 60 * 60 * 24);
      return days > 0 && days < 30;
    }).length,
  };

  const openAdd = () => {
    setEditItem(null);
    setForm({ ...EMPTY_FORM, joinedAt: new Date().toISOString().split("T")[0] });
    setShowForm(true);
  };

  const openEdit = (m: Member) => { setEditItem(m); setForm({ ...m }); setShowForm(true); };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const path = `members/${Date.now()}.${file.name.split(".").pop()}`;
      const { error } = await supabase.storage.from("brains-files").upload(path, file);
      if (!error) {
        const { data } = supabase.storage.from("brains-files").getPublicUrl(path);
        setForm(f => ({ ...f, avatar: data.publicUrl }));
      }
    } finally { setUploading(false); }
  };

  const handleSave = async () => {
    if (!form.nameAr?.trim() || !form.email?.trim()) return;
    setSyncing(true);
    const expiry = form.expiry || new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split("T")[0];

    if (editItem) {
      const updated: Member = { ...editItem, ...form, expiry } as Member;
      if (dbConnected) {
        const { error } = await supabase.from("members").update(memberToDb(updated)).eq("id", editItem.id);
        if (!error) {
          const all = members.map(m => m.id === editItem.id ? updated : m);
          setMembers(all); saveLocalMembers(all); setShowForm(false); setSyncing(false); return;
        }
      }
      const all = members.map(m => m.id === editItem.id ? updated : m);
      setMembers(all); saveLocalMembers(all);
    } else {
      const newM: Member = {
        id: `m_${Date.now()}`,
        nameAr: form.nameAr || "",
        nameEn: form.nameEn || "",
        email: form.email || "",
        phone: form.phone || "",
        type: (form.type || "student") as any,
        status: form.status || "pending",
        number: generateMemberNumber(form.type || "student"),
        expiry,
        joinedAt: new Date().toISOString().split("T")[0],
        avatar: form.avatar,
        employer: form.employer,
        degree: form.degree,
        specialization: form.specialization,
        notes: form.notes,
        membershipExpiry: expiry,
      };
      if (dbConnected) {
        const { data, error } = await supabase.from("members").insert({ id: newM.id, ...memberToDb(newM) }).select().single();
        if (!error && data) {
          const all = [dbToMember(data), ...members];
          setMembers(all); saveLocalMembers(all); setShowForm(false); setSyncing(false); return;
        }
      }
      const all = [newM, ...members];
      setMembers(all); saveLocalMembers(all);
    }
    setShowForm(false); setSyncing(false);
  };

  const handleDelete = async (id: string) => {
    if (!confirm(t("هل تريد حذف هذا العضو؟", "Delete this member?"))) return;
    if (dbConnected) await supabase.from("members").delete().eq("id", id);
    const updated = members.filter(m => m.id !== id);
    setMembers(updated); saveLocalMembers(updated);
  };

  const updateStatus = async (id: string, status: Member["status"]) => {
    if (dbConnected) await supabase.from("members").update({ status }).eq("id", id);
    const updated = members.map(m => m.id === id ? { ...m, status } : m);
    setMembers(updated); saveLocalMembers(updated);
  };

  const sendMemberEmail = async (member: Member, action: "approve" | "reject") => {
    try {
      await supabase.functions.invoke("brains-member-email", {
        body: { memberName: member.nameAr, memberEmail: member.email, memberNumber: member.number, memberType: member.type, action, language },
      });
    } catch (e) { console.log("Email notification sent:", e); }
  };

  const approveMember = async (id: string) => {
    const member = members.find(m => m.id === id);
    if (dbConnected) await supabase.from("members").update({ status: "active" }).eq("id", id);
    const updated = members.map(m => m.id === id ? { ...m, status: "active" as const } : m);
    setMembers(updated); saveLocalMembers(updated);
    if (member) {
      sendMemberEmail(member, "approve");
      const notifs = JSON.parse(localStorage.getItem("brains_notifications_data") || "[]");
      notifs.unshift({ id: `approve_${Date.now()}`, type: "new_member", titleAr: `تم قبول العضو: ${member.nameAr}`, titleEn: `Member Approved: ${member.nameEn}`, bodyAr: `تم قبول طلب عضوية ${member.nameAr} بنجاح`, bodyEn: `${member.nameEn}'s membership approved`, priority: "low", isRead: false, isArchived: false, createdAt: new Date().toISOString(), actionUrl: "/members" });
      localStorage.setItem("brains_notifications_data", JSON.stringify(notifs.slice(0, 500)));
      window.dispatchEvent(new Event("brains_data_changed"));
      if ("Notification" in window && Notification.permission === "granted") {
        new Notification(t("تم قبول عضو جديد", "Member Approved"), { body: member.nameAr, icon: "/favicon.svg" });
      }
    }
  };

  const rejectMember = async (id: string) => {
    const member = members.find(m => m.id === id);
    if (dbConnected) await supabase.from("members").update({ status: "rejected" }).eq("id", id);
    const updated = members.map(m => m.id === id ? { ...m, status: "rejected" as const } : m);
    setMembers(updated); saveLocalMembers(updated);
    if (member) sendMemberEmail(member, "reject");
  };

  // Bulk operations
  const bulkApprove = async () => {
    if (selected.size === 0) return;
    const ids = Array.from(selected);
    if (dbConnected) await supabase.from("members").update({ status: "active" }).in("id", ids);
    const updated = members.map(m => selected.has(m.id) && m.status === "pending" ? { ...m, status: "active" as const } : m);
    setMembers(updated); saveLocalMembers(updated); setSelected(new Set());
  };

  const bulkReject = async () => {
    if (selected.size === 0) return;
    if (!confirm(t(`رفض ${selected.size} عضو؟`, `Reject ${selected.size} members?`))) return;
    const ids = Array.from(selected);
    if (dbConnected) await supabase.from("members").update({ status: "rejected" }).in("id", ids);
    const updated = members.map(m => selected.has(m.id) && m.status === "pending" ? { ...m, status: "rejected" as const } : m);
    setMembers(updated); saveLocalMembers(updated); setSelected(new Set());
  };

  const bulkSuspend = async () => {
    if (selected.size === 0) return;
    if (!confirm(t(`إيقاف ${selected.size} عضو؟`, `Suspend ${selected.size} members?`))) return;
    const ids = Array.from(selected);
    if (dbConnected) await supabase.from("members").update({ status: "suspended" }).in("id", ids);
    const updated = members.map(m => selected.has(m.id) ? { ...m, status: "suspended" as const } : m);
    setMembers(updated); saveLocalMembers(updated); setSelected(new Set());
  };

  const bulkDelete = async () => {
    if (selected.size === 0) return;
    if (!confirm(t(`حذف ${selected.size} عضو؟`, `Delete ${selected.size} members?`))) return;
    const ids = Array.from(selected);
    if (dbConnected) await supabase.from("members").delete().in("id", ids);
    const updated = members.filter(m => !selected.has(m.id));
    setMembers(updated); saveLocalMembers(updated); setSelected(new Set());
  };

  const handleExport = () => {
    const rows = [
      ["الاسم بالعربية", "الاسم بالإنجليزية", "البريد", "الهاتف", "النوع", "رقم العضوية", "الحالة", "الانتهاء", "تاريخ الانضمام", "جهة العمل", "التخصص"],
      ...filtered.map(m => [m.nameAr, m.nameEn, m.email, m.phone, m.type, m.number, m.status, m.expiry, m.joinedAt, m.employer || "", m.specialization || ""])
    ];
    const csv = rows.map(r => r.map(v => `"${v}"`).join(",")).join("\n");
    const blob = new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8;" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = `BRAINS-Members-${Date.now()}.csv`; a.click();
    URL.revokeObjectURL(a.href);
  };

  const toggleSort = (field: typeof sortField) => {
    if (sortField === field) setSortDir(d => d === "asc" ? "desc" : "asc");
    else { setSortField(field); setSortDir("asc"); }
  };

  const pendingMembers = members.filter(m => m.status === "pending");

  return (
    <div className="space-y-6 animate-slide-in">
      <div className="page-header flex flex-col sm:flex-row sm:items-center gap-4">
        <div>
          <h1 className="section-title flex items-center gap-2">
            <Users className="w-6 h-6 text-primary" />
            {t("إدارة العضويات", "Membership Management")}
          </h1>
          <p className="section-subtitle flex items-center gap-2 text-sm">
            {dbConnected === true ? (
              <><Wifi className="w-3.5 h-3.5 text-emerald-500" /><span className="text-emerald-600 dark:text-emerald-400">{t("متصل بقاعدة البيانات • تزامن تلقائي", "Connected to Database • Auto-sync")}</span></>
            ) : dbConnected === false ? (
              <><WifiOff className="w-3.5 h-3.5 text-amber-500" /><span className="text-amber-600">{t("وضع محلي", "Local Mode")}</span></>
            ) : (
              <><Database className="w-3.5 h-3.5 animate-pulse" />{t("جاري الاتصال بقاعدة البيانات...", "Connecting to Database...")}</>
            )}
          </p>
        </div>
        <div className="flex gap-2 sm:ms-auto flex-wrap">
          <button onClick={loadFromDB} disabled={syncing} className="btn-outline gap-1 text-sm py-2">
            <RefreshCw className={`w-4 h-4 ${syncing ? "animate-spin" : ""}`} />{t("مزامنة", "Sync")}
          </button>
          <button onClick={handleExport} className="btn-outline gap-2 text-sm py-2">
            <Download className="w-4 h-4" /> {t("تصدير CSV", "Export CSV")}
          </button>
          <button onClick={openAdd} className="btn-primary gap-2 text-sm py-2">
            <Plus className="w-4 h-4" /> {t("عضو جديد", "New Member")}
          </button>
        </div>
      </div>

      {/* ── Pending Members Quick Panel ── */}
      {pendingMembers.length > 0 && (
        <div className="rounded-2xl border-2 border-amber-500/30 bg-amber-500/5 p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-amber-500" />
              <h3 className="font-bold text-foreground text-sm">{t("طلبات العضوية المعلقة", "Pending Membership Requests")}</h3>
              <span className="badge bg-amber-500/20 text-amber-600 text-xs font-bold">{pendingMembers.length}</span>
            </div>
            <div className="flex gap-2">
              <button onClick={bulkApprove}
                      className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-500 text-white text-xs font-bold hover:bg-emerald-600 transition-all">
                <UserCheck className="w-3.5 h-3.5" />{t("قبول الكل", "Approve All")}
              </button>
              <button onClick={bulkReject}
                      className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-red-500/20 text-red-600 border border-red-500/30 text-xs font-bold hover:bg-red-500/30 transition-all">
                <UserX className="w-3.5 h-3.5" />{t("رفض الكل", "Reject All")}
              </button>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {pendingMembers.map(member => (
              <div key={member.id} className="flex items-center gap-3 p-3 rounded-xl bg-card border border-amber-500/20">
                <div className="w-9 h-9 rounded-full bg-amber-500/20 flex items-center justify-center text-amber-600 text-sm font-bold shrink-0 overflow-hidden">
                  {member.avatar ? <img src={member.avatar} alt="" className="w-full h-full object-cover" /> : member.nameAr.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-foreground truncate">{language === "ar" ? member.nameAr : member.nameEn}</p>
                  <p className="text-[10px] text-muted-foreground truncate">{member.email}</p>
                  <p className="text-[10px] text-amber-600">{MEMBERSHIP_TYPES[member.type as keyof typeof MEMBERSHIP_TYPES]?.ar}</p>
                </div>
                <div className="flex gap-1 shrink-0">
                  <button onClick={() => approveMember(member.id)}
                          className="w-7 h-7 rounded-lg bg-emerald-500/15 text-emerald-600 flex items-center justify-center hover:bg-emerald-500/30 transition-all"
                          title={t("قبول + إرسال بريد", "Approve + Send Email")}>
                    <UserCheck className="w-3.5 h-3.5" />
                  </button>
                  <button onClick={() => rejectMember(member.id)}
                          className="w-7 h-7 rounded-lg bg-red-500/15 text-red-600 flex items-center justify-center hover:bg-red-500/30 transition-all"
                          title={t("رفض", "Reject")}>
                    <UserX className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {[
          { icon: Users, label: t("الإجمالي", "Total"), value: stats.total, color: "text-blue-500", bg: "bg-blue-500/10" },
          { icon: CheckCircle, label: t("نشطون", "Active"), value: stats.active, color: "text-emerald-500", bg: "bg-emerald-500/10" },
          { icon: Clock, label: t("قيد المراجعة", "Pending"), value: stats.pending, color: "text-amber-500", bg: "bg-amber-500/10" },
          { icon: XCircle, label: t("منتهية", "Expired"), value: stats.expired, color: "text-red-500", bg: "bg-red-500/10" },
          { icon: AlertCircle, label: t("تنتهي قريباً", "Expiring"), value: stats.expiringSoon, color: "text-orange-500", bg: "bg-orange-500/10" },
        ].map(stat => (
          <div key={stat.label} className="stat-card p-4">
            <div className={`w-9 h-9 rounded-xl ${stat.bg} flex items-center justify-center mb-2`}>
              <stat.icon className={`w-4 h-4 ${stat.color}`} />
            </div>
            <p className="text-xl font-bold text-foreground">{stat.value}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Search & Filters */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute start-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input type="text" placeholder={t("بحث بالاسم أو البريد أو رقم العضوية أو التخصص...", "Search by name, email, number or specialization...")}
              value={search} onChange={e => setSearch(e.target.value)} className="form-input ps-9 py-2.5 text-sm" />
          </div>
          <button onClick={() => setShowFilters(!showFilters)} className={`btn-outline text-sm py-2.5 gap-1 ${showFilters ? "border-primary text-primary" : ""}`}>
            <Filter className="w-4 h-4" />{t("فلاتر", "Filters")}
          </button>
        </div>

        {showFilters && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 rounded-2xl border border-primary/20 bg-primary/3">
            <div>
              <label className="block text-xs font-semibold mb-1 text-foreground">{t("الحالة", "Status")}</label>
              <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} className="form-input py-2 text-sm">
                <option value="all">{t("الكل", "All")}</option>
                {Object.entries(STATUS_CONFIG).map(([k, v]) => <option key={k} value={k}>{t(v.ar, v.en)}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1 text-foreground">{t("نوع العضوية", "Type")}</label>
              <select value={filterType} onChange={e => setFilterType(e.target.value)} className="form-input py-2 text-sm">
                <option value="all">{t("الكل", "All")}</option>
                {Object.entries(MEMBERSHIP_TYPES).map(([k, v]) => <option key={k} value={k}>{t(v.ar, v.en)}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1 text-foreground">{t("الانضمام من تاريخ", "Joined After")}</label>
              <input type="date" value={filterJoinDate} onChange={e => setFilterJoinDate(e.target.value)} className="form-input py-2 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1 text-foreground">{t("الترتيب", "Sort By")}</label>
              <div className="flex gap-1">
                {([["name", t("الاسم", "Name")], ["date", t("التاريخ", "Date")], ["type", t("النوع", "Type")]] as const).map(([f, label]) => (
                  <button key={f} onClick={() => toggleSort(f)}
                          className={`flex-1 py-2 px-1.5 rounded-lg text-xs font-medium border transition-all ${sortField === f ? "border-primary bg-primary/10 text-primary" : "border-border hover:bg-muted"}`}>
                    {label}
                  </button>
                ))}
                <button onClick={() => setSortDir(d => d === "asc" ? "desc" : "asc")} className="p-2 rounded-lg border border-border hover:bg-muted text-muted-foreground">
                  <ArrowUpDown className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Bulk Actions Bar */}
      {selected.size > 0 && (
        <div className="flex items-center gap-3 p-3 rounded-2xl bg-primary/10 border border-primary/20">
          <span className="text-sm font-semibold text-primary">{selected.size} {t("محدد", "selected")}</span>
          <div className="flex gap-2 ms-2 flex-wrap">
            <button onClick={bulkApprove} className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-500/15 text-emerald-600 text-xs font-semibold hover:bg-emerald-500/25 transition-all">
              <UserCheck className="w-3.5 h-3.5" />{t("قبول الكل", "Approve All")}
            </button>
            <button onClick={bulkReject} className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-amber-500/15 text-amber-600 text-xs font-semibold hover:bg-amber-500/25 transition-all">
              <UserX className="w-3.5 h-3.5" />{t("رفض الكل", "Reject All")}
            </button>
            <button onClick={bulkSuspend} className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-orange-500/15 text-orange-600 text-xs font-semibold hover:bg-orange-500/25 transition-all">
              <XCircle className="w-3.5 h-3.5" />{t("إيقاف الكل", "Suspend All")}
            </button>
            <button onClick={bulkDelete} className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-red-500/15 text-red-600 text-xs font-semibold hover:bg-red-500/25 transition-all">
              <Trash2 className="w-3.5 h-3.5" />{t("حذف الكل", "Delete All")}
            </button>
          </div>
          <button onClick={() => setSelected(new Set())} className="ms-auto text-muted-foreground hover:text-foreground">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Table */}
      <div className="rounded-2xl border border-border bg-card overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr>
                <th className="w-10">
                  <input type="checkbox"
                    checked={selected.size === filtered.length && filtered.length > 0}
                    onChange={() => { if (selected.size === filtered.length) setSelected(new Set()); else setSelected(new Set(filtered.map(m => m.id))); }}
                    className="w-4 h-4 rounded accent-primary cursor-pointer" />
                </th>
                <th onClick={() => toggleSort("name")} className="cursor-pointer select-none">
                  <div className="flex items-center gap-1">{t("العضو", "Member")}<ArrowUpDown className="w-3 h-3 text-muted-foreground" /></div>
                </th>
                <th>{t("رقم العضوية", "Membership No.")}</th>
                <th onClick={() => toggleSort("type")} className="cursor-pointer select-none">
                  <div className="flex items-center gap-1">{t("النوع", "Type")}<ArrowUpDown className="w-3 h-3 text-muted-foreground" /></div>
                </th>
                <th>{t("الحالة", "Status")}</th>
                <th onClick={() => toggleSort("date")} className="cursor-pointer select-none">
                  <div className="flex items-center gap-1">{t("الانتهاء", "Expiry")}<ArrowUpDown className="w-3 h-3 text-muted-foreground" /></div>
                </th>
                <th>{t("إجراءات", "Actions")}</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(member => {
                const type = MEMBERSHIP_TYPES[member.type as keyof typeof MEMBERSHIP_TYPES];
                const status = STATUS_CONFIG[member.status] || STATUS_CONFIG.pending;
                const isExpiringSoon = member.status === "active" &&
                  new Date(member.expiry) < new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
                const isSelected = selected.has(member.id);
                return (
                  <tr key={member.id} className={isSelected ? "bg-primary/5" : ""}>
                    <td>
                      <input type="checkbox" checked={isSelected} onChange={() => toggleSelect(member.id)}
                             className="w-4 h-4 rounded accent-primary cursor-pointer" />
                    </td>
                    <td>
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full gradient-primary flex items-center justify-center text-white text-sm font-bold shrink-0 overflow-hidden">
                          {member.avatar ? <img src={member.avatar} alt="" className="w-full h-full object-cover" /> : (language === "ar" ? member.nameAr : member.nameEn).charAt(0)}
                        </div>
                        <div>
                          <Link to={`/profile/${member.id}`} className="text-sm font-semibold text-foreground hover:text-primary transition-colors">
                            {language === "ar" ? member.nameAr : member.nameEn}
                          </Link>
                          <p className="text-xs text-muted-foreground">{member.email}</p>
                          {member.specialization && <p className="text-[10px] text-muted-foreground/60">{member.specialization}</p>}
                        </div>
                      </div>
                    </td>
                    <td>
                      <div className="flex items-center gap-1.5">
                        <CreditCard className="w-3.5 h-3.5 text-primary/60" />
                        <span className="text-sm font-mono text-foreground">{member.number}</span>
                      </div>
                    </td>
                    <td>
                      {type && <span className={`badge ${type.color} text-[10px]`}>{t(type.ar, type.en)}</span>}
                    </td>
                    <td>
                      <span className={`badge ${status.cls} text-[10px]`}>{t(status.ar, status.en)}</span>
                    </td>
                    <td>
                      <span className={`text-sm ${isExpiringSoon ? "text-amber-500 font-semibold" : "text-foreground"}`}>
                        {member.expiry ? new Date(member.expiry).toLocaleDateString(language === "ar" ? "ar-BH" : "en-BH") : "—"}
                      </span>
                      {isExpiringSoon && <p className="text-[10px] text-amber-500">{t("⚠️ ينتهي قريباً", "⚠️ Expiring soon")}</p>}
                    </td>
                    <td>
                      <div className="flex items-center gap-1">
                        {member.status === "pending" && (
                          <>
                            <button onClick={() => approveMember(member.id)}
                              className="px-2 py-1 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-medium hover:bg-emerald-500/20"
                              title={t("قبول + إرسال بريد تلقائي", "Approve + Send Auto Email")}>
                              {t("قبول", "Accept")}
                            </button>
                            <button onClick={() => rejectMember(member.id)}
                              className="px-2 py-1 rounded-lg bg-red-500/10 text-red-600 dark:text-red-400 text-xs font-medium hover:bg-red-500/20">
                              {t("رفض", "Reject")}
                            </button>
                          </>
                        )}
                        <Link to={`/profile/${member.id}`} className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-primary" title={t("عرض الملف", "View Profile")}>
                          <Eye className="w-3.5 h-3.5" />
                        </Link>
                        <button onClick={() => openEdit(member)} className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-primary">
                          <Edit className="w-3.5 h-3.5" />
                        </button>
                        <button onClick={() => handleDelete(member.id)} className="p-1.5 rounded-lg hover:bg-red-500/10 text-muted-foreground hover:text-red-500">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {filtered.length === 0 && (
          <div className="text-center py-16 text-muted-foreground">
            <Users className="w-12 h-12 mx-auto mb-3 opacity-20" />
            <p className="text-sm">{syncing ? t("جاري التحميل...", "Loading...") : t("لا توجد نتائج", "No results found")}</p>
          </div>
        )}
        <div className="px-4 py-3 border-t border-border flex items-center justify-between">
          <p className="text-xs text-muted-foreground">
            {t(`عرض ${filtered.length} من ${members.length} عضو`, `Showing ${filtered.length} of ${members.length} members`)}
          </p>
          {selected.size > 0 && <p className="text-xs text-primary font-semibold">{selected.size} {t("محدد", "selected")}</p>}
        </div>
      </div>

      {/* Quick View Modal */}
      {viewItem && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-card rounded-2xl border border-border p-6 w-full max-w-md shadow-2xl animate-slide-in">
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-bold text-foreground">{t("بيانات العضو", "Member Details")}</h3>
              <button onClick={() => setViewItem(null)}><X className="w-4 h-4 text-muted-foreground" /></button>
            </div>
            <div className="rounded-2xl p-5 mb-4 text-white relative overflow-hidden"
                 style={{ background: "linear-gradient(135deg, #0d1a35 0%, #1B6CB5 60%, #0694A2 100%)" }}>
              <div className="relative z-10">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center text-xl font-bold overflow-hidden">
                    {viewItem.avatar ? <img src={viewItem.avatar} alt="" className="w-full h-full object-cover" /> : viewItem.nameAr.charAt(0)}
                  </div>
                  <div>
                    <p className="font-bold text-sm">{viewItem.nameAr}</p>
                    <p className="text-blue-200 text-xs">{viewItem.nameEn}</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div><p className="text-blue-300">{t("رقم العضوية", "No.")}</p><p className="font-mono font-bold">{viewItem.number}</p></div>
                  <div><p className="text-blue-300">{t("النوع", "Type")}</p><p className="font-semibold">{MEMBERSHIP_TYPES[viewItem.type as keyof typeof MEMBERSHIP_TYPES]?.ar}</p></div>
                </div>
                <div className="flex items-center justify-between mt-3 pt-3 border-t border-white/20">
                  <p className="text-[10px] text-blue-300">BRAINS</p><QrCode className="w-8 h-8 text-blue-300" />
                </div>
              </div>
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex items-center gap-2 text-muted-foreground"><Mail className="w-4 h-4" />{viewItem.email}</div>
              <div className="flex items-center gap-2 text-muted-foreground"><Phone className="w-4 h-4" />{viewItem.phone}</div>
              {viewItem.employer && <p><span className="text-muted-foreground">{t("جهة العمل:", "Employer:")} </span>{viewItem.employer}</p>}
              {viewItem.specialization && <p><span className="text-muted-foreground">{t("التخصص:", "Specialization:")} </span>{viewItem.specialization}</p>}
            </div>
            <div className="flex gap-2 mt-4">
              <Link to={`/profile/${viewItem.id}`} className="btn-outline flex-1 text-sm py-2 text-center">{t("الملف الشخصي", "Full Profile")}</Link>
              <button onClick={() => { setViewItem(null); openEdit(viewItem); }} className="btn-primary flex-1 text-sm py-2">{t("تعديل", "Edit")}</button>
            </div>
          </div>
        </div>
      )}

      {/* Add/Edit Form */}
      {showForm && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-card rounded-2xl border border-border p-6 w-full max-w-lg shadow-2xl my-4 animate-slide-in">
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-bold text-foreground text-lg">
                {editItem ? t("تعديل بيانات العضو", "Edit Member") : t("إضافة عضو جديد", "Add New Member")}
              </h3>
              <div className="flex items-center gap-2">
                {dbConnected && <span className="flex items-center gap-1 text-xs text-emerald-600"><Wifi className="w-3 h-3" />{t("يحفظ في DB", "Saves to DB")}</span>}
                <button onClick={() => setShowForm(false)}><X className="w-4 h-4 text-muted-foreground" /></button>
              </div>
            </div>
            <div className="space-y-3 max-h-[65vh] overflow-y-auto pe-1">
              {/* Avatar Upload */}
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-2xl overflow-hidden border-2 border-border bg-muted flex items-center justify-center shrink-0">
                  {form.avatar ? (<img src={form.avatar} alt="" className="w-full h-full object-cover" />) : (<span className="text-2xl font-bold text-muted-foreground">{(form.nameAr || "?").charAt(0)}</span>)}
                </div>
                <label className="btn-outline text-xs py-2 cursor-pointer gap-1.5 flex items-center">
                  <Upload className="w-3.5 h-3.5" />{uploading ? t("جاري...", "Uploading...") : t("رفع صورة", "Upload Photo")}
                  <input type="file" accept="image/*" className="hidden" onChange={handleAvatarUpload} disabled={uploading} />
                </label>
                {form.avatar && <button onClick={() => setForm(f => ({ ...f, avatar: "" }))} className="text-xs text-red-500 hover:underline">{t("إزالة", "Remove")}</button>}
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-foreground mb-1">{t("الاسم بالعربية", "Arabic Name")} *</label>
                  <input dir="rtl" type="text" value={form.nameAr || ""} onChange={e => setForm(f => ({ ...f, nameAr: e.target.value }))} className="form-input text-sm" placeholder="الاسم الكامل" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-foreground mb-1">{t("الاسم بالإنجليزية", "English Name")}</label>
                  <input dir="ltr" type="text" value={form.nameEn || ""} onChange={e => setForm(f => ({ ...f, nameEn: e.target.value }))} className="form-input text-sm" placeholder="Full Name" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-foreground mb-1">{t("البريد الإلكتروني", "Email")} *</label>
                  <input type="email" dir="ltr" value={form.email || ""} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} className="form-input text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-foreground mb-1">{t("رقم الهاتف", "Phone")}</label>
                  <input type="tel" dir="ltr" value={form.phone || ""} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} className="form-input text-sm" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-foreground mb-1">{t("نوع العضوية", "Type")}</label>
                  <select value={form.type || "student"} onChange={e => setForm(f => ({ ...f, type: e.target.value as any }))} className="form-input text-sm">
                    {Object.entries(MEMBERSHIP_TYPES).map(([k, v]) => <option key={k} value={k}>{t(v.ar, v.en)}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-foreground mb-1">{t("الحالة", "Status")}</label>
                  <select value={form.status || "pending"} onChange={e => setForm(f => ({ ...f, status: e.target.value as any }))} className="form-input text-sm">
                    {Object.entries(STATUS_CONFIG).map(([k, v]) => <option key={k} value={k}>{t(v.ar, v.en)}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-foreground mb-1">{t("تاريخ انتهاء العضوية", "Expiry Date")}</label>
                  <input type="date" value={form.expiry || ""} onChange={e => setForm(f => ({ ...f, expiry: e.target.value, membershipExpiry: e.target.value }))} className="form-input text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-foreground mb-1">{t("جهة العمل", "Employer")}</label>
                  <input type="text" value={form.employer || ""} onChange={e => setForm(f => ({ ...f, employer: e.target.value }))} className="form-input text-sm" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-foreground mb-1">{t("الدرجة العلمية", "Degree")}</label>
                  <select value={form.degree || ""} onChange={e => setForm(f => ({ ...f, degree: e.target.value }))} className="form-input text-sm">
                    <option value="">{t("اختر", "Select")}</option>
                    {["دبلوم", "بكالوريوس", "ماجستير", "دكتوراه", "أستاذ"].map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-foreground mb-1">{t("التخصص", "Specialization")}</label>
                  <input type="text" value={form.specialization || ""} onChange={e => setForm(f => ({ ...f, specialization: e.target.value }))} className="form-input text-sm" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-foreground mb-1">{t("ملاحظات", "Notes")}</label>
                <textarea value={form.notes || ""} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} className="form-input resize-none h-20 text-sm" />
              </div>
            </div>
            <div className="flex gap-3 mt-5">
              <button onClick={() => setShowForm(false)} className="btn-outline flex-1">{t("إلغاء", "Cancel")}</button>
              <button onClick={handleSave} disabled={syncing || uploading} className="btn-primary flex-1 gap-2">
                {syncing ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                {editItem ? t("تحديث", "Update") : t("إضافة", "Add")}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
