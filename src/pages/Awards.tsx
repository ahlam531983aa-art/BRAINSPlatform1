import { useState } from "react";
import { Trophy, Clock, Award, Users, Plus, Edit, Trash2, X, Check, Upload, Image } from "lucide-react";
import { useApp } from "@/contexts/AppContext";
import { STORAGE_KEYS } from "@/constants";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_ANON_KEY);

interface AwardItem {
  id: string;
  nameAr: string;
  nameEn: string;
  category: string;
  cycle: string;
  status: "open" | "closed" | "judging" | "announced";
  applications: number;
  deadline: string;
  prize: string;
  description: string;
  imageUrl?: string;
  eligibility?: string;
  judges?: string;
  winner?: string;
}

const STATUS_CONFIG = {
  open: { ar: "مفتوح للتقديم", en: "Open", cls: "status-active" },
  closed: { ar: "مغلق", en: "Closed", cls: "status-inactive" },
  judging: { ar: "قيد التحكيم", en: "Judging", cls: "status-pending" },
  announced: { ar: "معلن النتائج", en: "Announced", cls: "status-review" },
};

const INITIAL_AWARDS: AwardItem[] = [
  { id: "a1", nameAr: "جائزة أفضل بحث علمي", nameEn: "Best Scientific Research Award", category: "البحث العلمي", cycle: "2025", status: "open", applications: 23, deadline: "2025-08-31", prize: "5,000 دينار بحريني", description: "جائزة سنوية لتكريم أفضل بحث علمي في مختلف المجالات", imageUrl: "https://images.unsplash.com/photo-1607748862156-7c548e7e98f4?w=400&h=250&fit=crop" },
  { id: "a2", nameAr: "جائزة الابتكار التكنولوجي", nameEn: "Technology Innovation Award", category: "الابتكار", cycle: "2025", status: "open", applications: 18, deadline: "2025-09-15", prize: "7,500 دينار بحريني", description: "جائزة للابتكارات التكنولوجية ذات الأثر المجتمعي", imageUrl: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=400&h=250&fit=crop" },
  { id: "a3", nameAr: "جائزة الباحث الشاب", nameEn: "Young Researcher Award", category: "الباحثون", cycle: "2025", status: "judging", applications: 41, deadline: "2025-06-30", prize: "3,000 دينار بحريني", description: "جائزة لتشجيع الباحثين الشباب دون سن الـ35" },
  { id: "a4", nameAr: "جائزة أفضل اختراع", nameEn: "Best Invention Award", category: "الاختراع", cycle: "2024", status: "announced", applications: 55, deadline: "2024-12-31", prize: "10,000 دينار بحريني", description: "أعلى جوائز الجمعية للاختراعات المتميزة", winner: "م. عمر ناصر الدوسري" },
];

function getAwards(): AwardItem[] {
  const stored = localStorage.getItem(STORAGE_KEYS.AWARDS_DATA);
  if (stored) return JSON.parse(stored);
  localStorage.setItem(STORAGE_KEYS.AWARDS_DATA, JSON.stringify(INITIAL_AWARDS));
  return INITIAL_AWARDS;
}
function saveAwards(d: AwardItem[]) {
  localStorage.setItem(STORAGE_KEYS.AWARDS_DATA, JSON.stringify(d));
  window.dispatchEvent(new Event("brains_data_changed"));
}

const EMPTY_FORM: Partial<AwardItem> = { nameAr: "", nameEn: "", category: "", cycle: new Date().getFullYear().toString(), status: "open", applications: 0, deadline: "", prize: "", description: "", eligibility: "", judges: "" };

export default function Awards() {
  const { t, language } = useApp();
  const [awards, setAwards] = useState<AwardItem[]>(getAwards);
  const [showForm, setShowForm] = useState(false);
  const [editItem, setEditItem] = useState<AwardItem | null>(null);
  const [form, setForm] = useState<Partial<AwardItem>>(EMPTY_FORM);
  const [uploading, setUploading] = useState(false);

  const stats = {
    total: awards.length,
    open: awards.filter(a => a.status === "open").length,
    applications: awards.reduce((a, aw) => a + aw.applications, 0),
    judging: awards.filter(a => a.status === "judging").length,
  };

  const openAdd = () => { setEditItem(null); setForm({ ...EMPTY_FORM }); setShowForm(true); };
  const openEdit = (a: AwardItem) => { setEditItem(a); setForm({ ...a }); setShowForm(true); };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const path = `awards/${Date.now()}.${file.name.split(".").pop()}`;
      const { error } = await supabase.storage.from("brains-files").upload(path, file);
      if (!error) {
        const { data } = supabase.storage.from("brains-files").getPublicUrl(path);
        setForm(f => ({ ...f, imageUrl: data.publicUrl }));
      }
    } finally { setUploading(false); }
  };

  const handleSave = () => {
    if (!form.nameAr?.trim()) return;
    if (editItem) {
      const updated = awards.map(a => a.id === editItem.id ? { ...a, ...form } as AwardItem : a);
      setAwards(updated); saveAwards(updated);
    } else {
      const newA: AwardItem = { id: `awd_${Date.now()}`, nameAr: form.nameAr || "", nameEn: form.nameEn || "", category: form.category || "", cycle: form.cycle || "2025", status: form.status || "open", applications: 0, deadline: form.deadline || "", prize: form.prize || "", description: form.description || "", imageUrl: form.imageUrl, eligibility: form.eligibility, judges: form.judges };
      const updated = [newA, ...awards];
      setAwards(updated); saveAwards(updated);
    }
    setShowForm(false);
  };

  const handleDelete = (id: string) => {
    if (!confirm(t("حذف هذه الجائزة؟", "Delete this award?"))) return;
    const updated = awards.filter(a => a.id !== id);
    setAwards(updated); saveAwards(updated);
  };

  return (
    <div className="space-y-6 animate-slide-in">
      <div className="page-header flex flex-col sm:flex-row sm:items-center gap-4">
        <div>
          <h1 className="section-title flex items-center gap-2"><Trophy className="w-6 h-6 text-amber-500" />{t("الجوائز والمسابقات", "Awards & Competitions")}</h1>
          <p className="section-subtitle">{t("إدارة جوائز الجمعية مع CRUD كامل ورفع الصور", "Manage awards with full CRUD and image upload")}</p>
        </div>
        <button onClick={openAdd} className="btn-primary gap-2 text-sm py-2 sm:ms-auto"><Plus className="w-4 h-4" />{t("جائزة جديدة", "New Award")}</button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { icon: Trophy, label: t("إجمالي الجوائز", "Total Awards"), value: stats.total, color: "text-amber-500", bg: "bg-amber-500/10" },
          { icon: Award, label: t("مفتوح للتقديم", "Open"), value: stats.open, color: "text-emerald-500", bg: "bg-emerald-500/10" },
          { icon: Users, label: t("إجمالي الطلبات", "Applications"), value: stats.applications, color: "text-blue-500", bg: "bg-blue-500/10" },
          { icon: Clock, label: t("قيد التحكيم", "Judging"), value: stats.judging, color: "text-purple-500", bg: "bg-purple-500/10" },
        ].map(s => (
          <div key={s.label} className="stat-card">
            <div className={`w-11 h-11 rounded-xl ${s.bg} flex items-center justify-center mb-3`}><s.icon className={`w-5 h-5 ${s.color}`} /></div>
            <p className="text-2xl font-bold text-foreground">{s.value}</p>
            <p className="text-xs text-muted-foreground">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {awards.map(award => {
          const status = STATUS_CONFIG[award.status];
          return (
            <div key={award.id} className="rounded-2xl border border-border bg-card overflow-hidden card-hover group">
              {award.imageUrl && (
                <div className="h-32 overflow-hidden relative">
                  <img src={award.imageUrl} alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
                  <div className="absolute top-2 end-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => openEdit(award)} className="w-7 h-7 rounded-lg bg-white/90 text-gray-700 flex items-center justify-center hover:bg-white"><Edit className="w-3.5 h-3.5" /></button>
                    <button onClick={() => handleDelete(award.id)} className="w-7 h-7 rounded-lg bg-red-500/90 text-white flex items-center justify-center hover:bg-red-500"><Trash2 className="w-3.5 h-3.5" /></button>
                  </div>
                </div>
              )}
              <div className="p-5">
                <div className="flex items-start gap-3 mb-4">
                  {!award.imageUrl && (
                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center shrink-0">
                      <Trophy className="w-6 h-6 text-white" />
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-foreground text-sm mb-0.5">{language === "ar" ? award.nameAr : award.nameEn}</h3>
                    <div className="flex items-center gap-2">
                      <span className="badge bg-muted text-muted-foreground text-[10px]">{award.category}</span>
                      <span className="text-xs text-muted-foreground">{award.cycle}</span>
                    </div>
                  </div>
                  <span className={`badge ${status.cls} text-xs shrink-0`}>{t(status.ar, status.en)}</span>
                </div>
                <p className="text-xs text-muted-foreground mb-4 line-clamp-2">{award.description}</p>
                {award.winner && (
                  <div className="flex items-center gap-2 mb-3 p-2 rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800">
                    <Trophy className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                    <span className="text-xs text-amber-700 dark:text-amber-400">{t("الفائز:", "Winner:")} {award.winner}</span>
                  </div>
                )}
                <div className="grid grid-cols-3 gap-2 text-center mb-4">
                  <div className="bg-muted/50 rounded-xl p-2"><p className="text-sm font-bold text-primary text-[11px] leading-tight">{award.prize}</p><p className="text-[10px] text-muted-foreground mt-0.5">{t("الجائزة", "Prize")}</p></div>
                  <div className="bg-muted/50 rounded-xl p-2"><p className="text-sm font-bold text-foreground">{award.applications}</p><p className="text-[10px] text-muted-foreground">{t("طلب", "Apps")}</p></div>
                  <div className="bg-muted/50 rounded-xl p-2"><p className="text-sm font-bold text-foreground">{new Date(award.deadline).toLocaleDateString(language === "ar" ? "ar-BH" : "en-BH", { month: "short", day: "numeric" })}</p><p className="text-[10px] text-muted-foreground">{t("الموعد", "Deadline")}</p></div>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => openEdit(award)} className="btn-outline flex-1 py-1.5 text-xs gap-1"><Edit className="w-3 h-3" />{t("تعديل", "Edit")}</button>
                  <button onClick={() => handleDelete(award.id)} className="px-3 py-1.5 rounded-xl border border-red-500/30 text-red-500 hover:bg-red-500/10 text-xs transition-colors"><Trash2 className="w-3.5 h-3.5" /></button>
                  {award.status === "open" && <button className="btn-primary flex-1 py-1.5 text-xs">{t("تقديم طلب", "Apply")}</button>}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-card rounded-2xl border border-border p-6 w-full max-w-lg shadow-2xl my-4 animate-slide-in">
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-bold text-foreground text-lg">{editItem ? t("تعديل الجائزة", "Edit Award") : t("جائزة جديدة", "New Award")}</h3>
              <button onClick={() => setShowForm(false)}><X className="w-4 h-4 text-muted-foreground" /></button>
            </div>
            <div className="space-y-3 max-h-[65vh] overflow-y-auto">
              <div className="h-28 rounded-xl bg-muted overflow-hidden relative flex items-center justify-center">
                {form.imageUrl ? <img src={form.imageUrl} alt="" className="w-full h-full object-cover" /> : <Trophy className="w-8 h-8 text-muted-foreground opacity-30" />}
                <label className="absolute bottom-2 end-2 btn-primary text-xs py-1.5 cursor-pointer gap-1 flex items-center">
                  <Upload className="w-3.5 h-3.5" />{uploading ? t("جاري...", "...") : t("رفع صورة", "Upload")}
                  <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} disabled={uploading} />
                </label>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="block text-xs font-semibold mb-1 text-foreground">{t("الاسم بالعربية", "Arabic Name")} *</label><input dir="rtl" type="text" value={form.nameAr || ""} onChange={e => setForm(f => ({ ...f, nameAr: e.target.value }))} className="form-input text-sm" /></div>
                <div><label className="block text-xs font-semibold mb-1 text-foreground">{t("الاسم بالإنجليزية", "English Name")}</label><input dir="ltr" type="text" value={form.nameEn || ""} onChange={e => setForm(f => ({ ...f, nameEn: e.target.value }))} className="form-input text-sm" /></div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="block text-xs font-semibold mb-1 text-foreground">{t("التصنيف", "Category")}</label><input type="text" value={form.category || ""} onChange={e => setForm(f => ({ ...f, category: e.target.value }))} className="form-input text-sm" /></div>
                <div><label className="block text-xs font-semibold mb-1 text-foreground">{t("الدورة", "Cycle")}</label><input type="text" dir="ltr" value={form.cycle || ""} onChange={e => setForm(f => ({ ...f, cycle: e.target.value }))} className="form-input text-sm" /></div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="block text-xs font-semibold mb-1 text-foreground">{t("قيمة الجائزة", "Prize Value")}</label><input type="text" value={form.prize || ""} onChange={e => setForm(f => ({ ...f, prize: e.target.value }))} className="form-input text-sm" placeholder={t("5,000 دينار بحريني", "5,000 BHD")} /></div>
                <div><label className="block text-xs font-semibold mb-1 text-foreground">{t("آخر موعد", "Deadline")}</label><input type="date" value={form.deadline || ""} onChange={e => setForm(f => ({ ...f, deadline: e.target.value }))} className="form-input text-sm" /></div>
              </div>
              <div><label className="block text-xs font-semibold mb-1 text-foreground">{t("الحالة", "Status")}</label>
                <select value={form.status || "open"} onChange={e => setForm(f => ({ ...f, status: e.target.value as any }))} className="form-input text-sm">
                  {Object.entries(STATUS_CONFIG).map(([k, v]) => <option key={k} value={k}>{t(v.ar, v.en)}</option>)}
                </select></div>
              <div><label className="block text-xs font-semibold mb-1 text-foreground">{t("الوصف", "Description")}</label><textarea value={form.description || ""} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} className="form-input resize-none h-20 text-sm" /></div>
              <div><label className="block text-xs font-semibold mb-1 text-foreground">{t("شروط الأهلية", "Eligibility")}</label><textarea value={form.eligibility || ""} onChange={e => setForm(f => ({ ...f, eligibility: e.target.value }))} className="form-input resize-none h-16 text-sm" /></div>
              {form.status === "announced" && (
                <div><label className="block text-xs font-semibold mb-1 text-foreground">{t("اسم الفائز", "Winner Name")}</label><input type="text" value={form.winner || ""} onChange={e => setForm(f => ({ ...f, winner: e.target.value }))} className="form-input text-sm" /></div>
              )}
            </div>
            <div className="flex gap-3 mt-5">
              <button onClick={() => setShowForm(false)} className="btn-outline flex-1">{t("إلغاء", "Cancel")}</button>
              <button onClick={handleSave} disabled={uploading} className="btn-primary flex-1 gap-2"><Check className="w-4 h-4" />{editItem ? t("تحديث", "Update") : t("إضافة", "Add")}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
