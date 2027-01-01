import { useState } from "react";
import { Users2, Calendar, FileText, Plus, CheckCircle, Edit, Trash2, X, Check, User } from "lucide-react";
import { useApp } from "@/contexts/AppContext";
import { STORAGE_KEYS } from "@/constants";

interface CommitteeItem {
  id: string;
  nameAr: string;
  nameEn: string;
  type: string;
  head: string;
  members: number;
  status: "active" | "inactive";
  formedAt: string;
  mandate: string;
  meetingsCount: number;
  decisionsCount: number;
  membersList?: string[];
  nextMeeting?: string;
}

const INITIAL_COMMITTEES: CommitteeItem[] = [
  { id: "com1", nameAr: "اللجنة العلمية", nameEn: "Scientific Committee", type: "علمية", head: "د. أحمد محمد الشيخ", members: 9, status: "active", formedAt: "2023-01-01", mandate: "الإشراف على الأبحاث وضمان الجودة العلمية", meetingsCount: 24, decisionsCount: 87, nextMeeting: "2025-07-15" },
  { id: "com2", nameAr: "لجنة الابتكار", nameEn: "Innovation Committee", type: "تقنية", head: "م. خالد عبدالله المطيري", members: 7, status: "active", formedAt: "2023-01-01", mandate: "تقييم الابتكارات وتطوير الاختراعات", meetingsCount: 18, decisionsCount: 64, nextMeeting: "2025-07-20" },
  { id: "com3", nameAr: "لجنة العضويات", nameEn: "Membership Committee", type: "إدارية", head: "أ. هند الفاروق", members: 5, status: "active", formedAt: "2023-01-01", mandate: "مراجعة طلبات العضوية واعتمادها", meetingsCount: 30, decisionsCount: 234 },
  { id: "com4", nameAr: "اللجنة المالية", nameEn: "Finance Committee", type: "مالية", head: "أ. محمد الجفيري", members: 4, status: "active", formedAt: "2023-01-01", mandate: "الإشراف المالي وإعداد الميزانيات", meetingsCount: 12, decisionsCount: 45 },
  { id: "com5", nameAr: "لجنة الجوائز والتحكيم", nameEn: "Awards & Judging Committee", type: "علمية", head: "د. فاطمة علي النعيمي", members: 8, status: "active", formedAt: "2023-03-01", mandate: "الإشراف على عملية التحكيم في الجوائز السنوية", meetingsCount: 8, decisionsCount: 32 },
  { id: "com6", nameAr: "لجنة التخطيط والتطوير", nameEn: "Planning & Development Committee", type: "استراتيجية", head: "أ. سعد المحمود", members: 6, status: "inactive", formedAt: "2022-06-01", mandate: "وضع الخطط الاستراتيجية للجمعية", meetingsCount: 5, decisionsCount: 18 },
];

function getCommittees(): CommitteeItem[] {
  const stored = localStorage.getItem(STORAGE_KEYS.COMMITTEES_DATA);
  if (stored) return JSON.parse(stored);
  localStorage.setItem(STORAGE_KEYS.COMMITTEES_DATA, JSON.stringify(INITIAL_COMMITTEES));
  return INITIAL_COMMITTEES;
}
function saveCommittees(d: CommitteeItem[]) {
  localStorage.setItem(STORAGE_KEYS.COMMITTEES_DATA, JSON.stringify(d));
  window.dispatchEvent(new Event("brains_data_changed"));
}

const EMPTY_FORM: Partial<CommitteeItem> = { nameAr: "", nameEn: "", type: "إدارية", head: "", members: 5, status: "active", formedAt: new Date().toISOString().split("T")[0], mandate: "", meetingsCount: 0, decisionsCount: 0 };

const COMMITTEE_TYPES = ["علمية", "تقنية", "إدارية", "مالية", "استراتيجية", "قانونية", "إعلامية"];

export default function Committees() {
  const { t, language } = useApp();
  const [committees, setCommittees] = useState<CommitteeItem[]>(getCommittees);
  const [showForm, setShowForm] = useState(false);
  const [editItem, setEditItem] = useState<CommitteeItem | null>(null);
  const [viewItem, setViewItem] = useState<CommitteeItem | null>(null);
  const [form, setForm] = useState<Partial<CommitteeItem>>(EMPTY_FORM);

  const stats = {
    total: committees.length,
    active: committees.filter(c => c.status === "active").length,
    totalMembers: committees.reduce((s, c) => s + c.members, 0),
    meetings: committees.reduce((s, c) => s + c.meetingsCount, 0),
  };

  const openAdd = () => { setEditItem(null); setForm({ ...EMPTY_FORM }); setShowForm(true); };
  const openEdit = (c: CommitteeItem) => { setEditItem(c); setForm({ ...c }); setShowForm(true); };

  const handleSave = () => {
    if (!form.nameAr?.trim()) return;
    if (editItem) {
      const updated = committees.map(c => c.id === editItem.id ? { ...c, ...form } as CommitteeItem : c);
      setCommittees(updated); saveCommittees(updated);
    } else {
      const newC: CommitteeItem = { id: `com_${Date.now()}`, nameAr: form.nameAr || "", nameEn: form.nameEn || "", type: form.type || "إدارية", head: form.head || "", members: form.members || 5, status: form.status || "active", formedAt: form.formedAt || new Date().toISOString().split("T")[0], mandate: form.mandate || "", meetingsCount: 0, decisionsCount: 0, nextMeeting: form.nextMeeting };
      const updated = [newC, ...committees];
      setCommittees(updated); saveCommittees(updated);
    }
    setShowForm(false);
  };

  const handleDelete = (id: string) => {
    if (!confirm(t("حذف هذه اللجنة؟", "Delete this committee?"))) return;
    const updated = committees.filter(c => c.id !== id);
    setCommittees(updated); saveCommittees(updated);
  };

  const addMeeting = (id: string) => {
    const updated = committees.map(c => c.id === id ? { ...c, meetingsCount: c.meetingsCount + 1 } : c);
    setCommittees(updated); saveCommittees(updated);
  };

  const addDecision = (id: string) => {
    const updated = committees.map(c => c.id === id ? { ...c, decisionsCount: c.decisionsCount + 1 } : c);
    setCommittees(updated); saveCommittees(updated);
  };

  return (
    <div className="space-y-6 animate-slide-in">
      <div className="page-header flex flex-col sm:flex-row sm:items-center gap-4">
        <div>
          <h1 className="section-title flex items-center gap-2"><Users2 className="w-6 h-6 text-primary" />{t("اللجان", "Committees")}</h1>
          <p className="section-subtitle">{t("إدارة لجان الجمعية والاجتماعات والقرارات مع CRUD كامل", "Manage committees, meetings, and decisions with full CRUD")}</p>
        </div>
        <button onClick={openAdd} className="btn-primary gap-2 text-sm py-2 sm:ms-auto"><Plus className="w-4 h-4" />{t("لجنة جديدة", "New Committee")}</button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { icon: Users2, label: t("إجمالي اللجان", "Total"), value: stats.total, color: "text-blue-500", bg: "bg-blue-500/10" },
          { icon: CheckCircle, label: t("نشطة", "Active"), value: stats.active, color: "text-emerald-500", bg: "bg-emerald-500/10" },
          { icon: User, label: t("الأعضاء", "Members"), value: stats.totalMembers, color: "text-purple-500", bg: "bg-purple-500/10" },
          { icon: Calendar, label: t("اجتماعات", "Meetings"), value: stats.meetings, color: "text-amber-500", bg: "bg-amber-500/10" },
        ].map(s => (
          <div key={s.label} className="stat-card">
            <div className={`w-11 h-11 rounded-xl ${s.bg} flex items-center justify-center mb-3`}><s.icon className={`w-5 h-5 ${s.color}`} /></div>
            <p className="text-2xl font-bold text-foreground">{s.value}</p>
            <p className="text-xs text-muted-foreground">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {committees.map(committee => (
          <div key={committee.id} className="rounded-2xl border border-border bg-card p-5 card-hover group">
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                  <Users2 className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground text-sm">{language === "ar" ? committee.nameAr : committee.nameEn}</h3>
                  <span className="badge bg-muted text-muted-foreground text-[10px]">{committee.type}</span>
                </div>
              </div>
              <span className={`badge text-xs ${committee.status === "active" ? "status-active" : "status-inactive"}`}>
                {t(committee.status === "active" ? "نشطة" : "غير نشطة", committee.status === "active" ? "Active" : "Inactive")}
              </span>
            </div>
            <p className="text-xs text-muted-foreground mb-3 line-clamp-2">{committee.mandate}</p>
            <div className="flex items-center gap-2 text-xs text-muted-foreground mb-3">
              <User className="w-3.5 h-3.5" />
              <span className="font-medium text-foreground">{t("الرئيس:", "Head:")}</span>
              {committee.head}
            </div>
            {committee.nextMeeting && (
              <div className="flex items-center gap-2 text-xs text-primary mb-3 p-2 rounded-xl bg-primary/5 border border-primary/10">
                <Calendar className="w-3.5 h-3.5" />
                {t("الاجتماع القادم:", "Next Meeting:")} {new Date(committee.nextMeeting).toLocaleDateString(language === "ar" ? "ar-BH" : "en-BH")}
              </div>
            )}
            <div className="grid grid-cols-3 gap-2 text-center py-3 border-t border-border/50 mb-3">
              <div><p className="text-sm font-bold text-foreground">{committee.members}</p><p className="text-[10px] text-muted-foreground">{t("عضو", "Members")}</p></div>
              <div>
                <div className="flex items-center justify-center gap-1">
                  <p className="text-sm font-bold text-foreground">{committee.meetingsCount}</p>
                  <button onClick={() => addMeeting(committee.id)} className="w-4 h-4 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs hover:bg-primary/20 transition-colors">+</button>
                </div>
                <p className="text-[10px] text-muted-foreground">{t("اجتماع", "Meetings")}</p>
              </div>
              <div>
                <div className="flex items-center justify-center gap-1">
                  <p className="text-sm font-bold text-foreground">{committee.decisionsCount}</p>
                  <button onClick={() => addDecision(committee.id)} className="w-4 h-4 rounded-full bg-amber-500/10 text-amber-500 flex items-center justify-center text-xs hover:bg-amber-500/20 transition-colors">+</button>
                </div>
                <p className="text-[10px] text-muted-foreground">{t("قرار", "Decisions")}</p>
              </div>
            </div>
            <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
              <button onClick={() => setViewItem(committee)} className="btn-outline flex-1 text-xs py-1.5">{t("التفاصيل", "Details")}</button>
              <button onClick={() => openEdit(committee)} className="btn-outline flex-1 text-xs py-1.5 gap-1"><Edit className="w-3 h-3" />{t("تعديل", "Edit")}</button>
              <button onClick={() => handleDelete(committee.id)} className="px-2 py-1.5 rounded-xl border border-red-500/30 text-red-500 hover:bg-red-500/10 text-xs transition-colors"><Trash2 className="w-3.5 h-3.5" /></button>
            </div>
          </div>
        ))}
      </div>

      {/* View Modal */}
      {viewItem && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-card rounded-2xl border border-border p-6 w-full max-w-md shadow-2xl animate-slide-in">
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-bold text-foreground">{t("تفاصيل اللجنة", "Committee Details")}</h3>
              <button onClick={() => setViewItem(null)}><X className="w-4 h-4 text-muted-foreground" /></button>
            </div>
            <div className="space-y-3">
              <div className="flex items-center gap-3 p-3 rounded-xl bg-muted/50">
                <Users2 className="w-5 h-5 text-primary" />
                <div>
                  <p className="font-semibold text-foreground">{viewItem.nameAr}</p>
                  <p className="text-xs text-muted-foreground">{viewItem.nameEn}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div><p className="text-muted-foreground text-xs">{t("النوع", "Type")}</p><p className="font-medium text-foreground">{viewItem.type}</p></div>
                <div><p className="text-muted-foreground text-xs">{t("الحالة", "Status")}</p><p className="font-medium text-foreground">{t(viewItem.status === "active" ? "نشطة" : "غير نشطة", viewItem.status)}</p></div>
                <div><p className="text-muted-foreground text-xs">{t("الرئيس", "Head")}</p><p className="font-medium text-foreground">{viewItem.head}</p></div>
                <div><p className="text-muted-foreground text-xs">{t("تاريخ التشكيل", "Formed")}</p><p className="font-medium text-foreground">{viewItem.formedAt}</p></div>
              </div>
              <div className="p-3 rounded-xl bg-muted/50">
                <p className="text-xs text-muted-foreground mb-1">{t("المهام", "Mandate")}</p>
                <p className="text-sm text-foreground">{viewItem.mandate}</p>
              </div>
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-2"><p className="font-bold text-blue-600">{viewItem.members}</p><p className="text-[10px] text-muted-foreground">{t("أعضاء", "Members")}</p></div>
                <div className="bg-purple-50 dark:bg-purple-900/20 rounded-xl p-2"><p className="font-bold text-purple-600">{viewItem.meetingsCount}</p><p className="text-[10px] text-muted-foreground">{t("اجتماعات", "Meetings")}</p></div>
                <div className="bg-amber-50 dark:bg-amber-900/20 rounded-xl p-2"><p className="font-bold text-amber-600">{viewItem.decisionsCount}</p><p className="text-[10px] text-muted-foreground">{t("قرارات", "Decisions")}</p></div>
              </div>
            </div>
            <div className="flex gap-2 mt-4">
              <button onClick={() => { setViewItem(null); openEdit(viewItem); }} className="btn-primary flex-1 text-sm py-2">{t("تعديل", "Edit")}</button>
              <button onClick={() => setViewItem(null)} className="btn-outline flex-1 text-sm py-2">{t("إغلاق", "Close")}</button>
            </div>
          </div>
        </div>
      )}

      {/* Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-card rounded-2xl border border-border p-6 w-full max-w-lg shadow-2xl my-4 animate-slide-in">
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-bold text-foreground text-lg">{editItem ? t("تعديل اللجنة", "Edit Committee") : t("لجنة جديدة", "New Committee")}</h3>
              <button onClick={() => setShowForm(false)}><X className="w-4 h-4 text-muted-foreground" /></button>
            </div>
            <div className="space-y-3 max-h-[65vh] overflow-y-auto">
              <div className="grid grid-cols-2 gap-3">
                <div><label className="block text-xs font-semibold mb-1 text-foreground">{t("الاسم بالعربية", "Arabic Name")} *</label><input dir="rtl" type="text" value={form.nameAr || ""} onChange={e => setForm(f => ({ ...f, nameAr: e.target.value }))} className="form-input text-sm" /></div>
                <div><label className="block text-xs font-semibold mb-1 text-foreground">{t("الاسم بالإنجليزية", "English Name")}</label><input dir="ltr" type="text" value={form.nameEn || ""} onChange={e => setForm(f => ({ ...f, nameEn: e.target.value }))} className="form-input text-sm" /></div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="block text-xs font-semibold mb-1 text-foreground">{t("النوع", "Type")}</label>
                  <select value={form.type || "إدارية"} onChange={e => setForm(f => ({ ...f, type: e.target.value }))} className="form-input text-sm">
                    {COMMITTEE_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                  </select></div>
                <div><label className="block text-xs font-semibold mb-1 text-foreground">{t("الحالة", "Status")}</label>
                  <select value={form.status || "active"} onChange={e => setForm(f => ({ ...f, status: e.target.value as any }))} className="form-input text-sm">
                    <option value="active">{t("نشطة", "Active")}</option>
                    <option value="inactive">{t("غير نشطة", "Inactive")}</option>
                  </select></div>
              </div>
              <div><label className="block text-xs font-semibold mb-1 text-foreground">{t("الرئيس", "Head")}</label><input type="text" value={form.head || ""} onChange={e => setForm(f => ({ ...f, head: e.target.value }))} className="form-input text-sm" /></div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="block text-xs font-semibold mb-1 text-foreground">{t("عدد الأعضاء", "Members Count")}</label><input type="number" value={form.members || 5} onChange={e => setForm(f => ({ ...f, members: Number(e.target.value) }))} className="form-input text-sm" /></div>
                <div><label className="block text-xs font-semibold mb-1 text-foreground">{t("تاريخ التشكيل", "Formed Date")}</label><input type="date" value={form.formedAt || ""} onChange={e => setForm(f => ({ ...f, formedAt: e.target.value }))} className="form-input text-sm" /></div>
              </div>
              <div><label className="block text-xs font-semibold mb-1 text-foreground">{t("الاجتماع القادم", "Next Meeting")}</label><input type="date" value={form.nextMeeting || ""} onChange={e => setForm(f => ({ ...f, nextMeeting: e.target.value }))} className="form-input text-sm" /></div>
              <div><label className="block text-xs font-semibold mb-1 text-foreground">{t("المهام والاختصاصات", "Mandate")}</label><textarea value={form.mandate || ""} onChange={e => setForm(f => ({ ...f, mandate: e.target.value }))} className="form-input resize-none h-24 text-sm" /></div>
            </div>
            <div className="flex gap-3 mt-5">
              <button onClick={() => setShowForm(false)} className="btn-outline flex-1">{t("إلغاء", "Cancel")}</button>
              <button onClick={handleSave} className="btn-primary flex-1 gap-2"><Check className="w-4 h-4" />{editItem ? t("تحديث", "Update") : t("إضافة", "Add")}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
