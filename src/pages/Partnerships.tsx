import { useState } from "react";
import {
  Handshake, Plus, Edit, Trash2, X, Check, Building, Globe, Phone, Mail,
  Upload, Search, Calendar, AlertCircle, Eye,
  FileText, Star, Users, TrendingUp, Send
} from "lucide-react";
import { useApp } from "@/contexts/AppContext";
import { STORAGE_KEYS } from "@/constants";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_ANON_KEY);

interface Partnership {
  id: string;
  nameAr: string;
  nameEn: string;
  category: string;
  logoUrl?: string;
  country: string;
  city?: string;
  contactPerson: string;
  contactTitle?: string;
  email: string;
  phone: string;
  website?: string;
  startDate: string;
  endDate?: string;
  renewalDate?: string;
  status: string;
  priority: string;
  areas: string[];
  notes?: string;
  agreementFile?: string;
  benefits?: string;
  obligations?: string;
  value?: number;
  currency?: string;
  requestForm?: {
    submittedBy: string;
    submittedAt: string;
    purpose: string;
    expectedBenefits: string;
    status: string;
  };
}

// Safe config accessors with fallbacks
const CATEGORY_CONFIG: Record<string, { ar: string; en: string; color: string; icon: string }> = {
  academic:      { ar: "أكاديمي",              en: "Academic",     color: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",   icon: "🎓" },
  government:    { ar: "حكومي",               en: "Government",   color: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400", icon: "🏛️" },
  private:       { ar: "خاص",                en: "Private",      color: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400", icon: "🏢" },
  international: { ar: "دولي",               en: "International",color: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400",icon: "🌍" },
  ngo:           { ar: "منظمة غير حكومية",    en: "NGO",          color: "bg-teal-100 text-teal-700 dark:bg-teal-900/30 dark:text-teal-400",    icon: "🤝" },
  other:         { ar: "أخرى",               en: "Other",        color: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300",       icon: "🏷️" },
};

const STATUS_CONFIG: Record<string, { ar: string; en: string; cls: string }> = {
  active:            { ar: "نشطة",        en: "Active",             cls: "status-active" },
  pending:           { ar: "معلقة",       en: "Pending",            cls: "status-pending" },
  expired:           { ar: "منتهية",      en: "Expired",            cls: "status-inactive" },
  under_negotiation: { ar: "قيد التفاوض", en: "Under Negotiation",  cls: "status-review" },
};

const PRIORITY_CONFIG: Record<string, { ar: string; en: string; color: string }> = {
  high:   { ar: "عالية",    en: "High",   color: "text-red-500" },
  medium: { ar: "متوسطة",   en: "Medium", color: "text-amber-500" },
  low:    { ar: "منخفضة",   en: "Low",    color: "text-muted-foreground" },
};

// Safe accessor helpers
const getCat = (c: string) => CATEGORY_CONFIG[c] || CATEGORY_CONFIG.other;
const getSts = (s: string) => STATUS_CONFIG[s] || STATUS_CONFIG.pending;
const getPri = (p: string) => PRIORITY_CONFIG[p] || PRIORITY_CONFIG.medium;

const DEFAULT_PARTNERSHIPS: Partnership[] = [
  { id: "p1", nameAr: "جامعة البحرين", nameEn: "University of Bahrain", category: "academic", logoUrl: "https://images.unsplash.com/photo-1564981797816-1043664bf78d?w=80&h=80&fit=crop", country: "البحرين", city: "الصخير", contactPerson: "د. أحمد الجفيري", contactTitle: "عميد كلية الدراسات العليا", email: "research@uob.edu.bh", phone: "+973 1738 0000", website: "uob.edu.bh", startDate: "2022-01-01", endDate: "2026-12-31", renewalDate: "2025-10-01", status: "active", priority: "high", areas: ["بحث علمي", "تدريب", "تبادل أكاديمي", "منح دراسية"], benefits: "وصول للمختبرات، مشاركة الأبحاث، خصم 20% على الدورات", obligations: "تقديم 5 محاضرات سنوياً، مراجعة الأبحاث المشتركة" },
  { id: "p2", nameAr: "هيئة المعلومات والحكومة الإلكترونية", nameEn: "iGA Bahrain", category: "government", logoUrl: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=80&h=80&fit=crop", country: "البحرين", city: "المنامة", contactPerson: "أ. علي البلوشي", contactTitle: "مدير الشراكات", email: "info@iga.gov.bh", phone: "+973 1700 0000", startDate: "2023-06-01", endDate: "2025-06-30", status: "active", priority: "high", areas: ["التحول الرقمي", "تحليل البيانات", "الحوكمة الإلكترونية"] },
  { id: "p3", nameAr: "شركة بتلكو للاتصالات", nameEn: "Batelco Telecommunications", category: "private", logoUrl: "https://images.unsplash.com/photo-1560179707-f14e90ef3623?w=80&h=80&fit=crop", country: "البحرين", city: "المنامة", contactPerson: "م. خالد النعيمي", contactTitle: "مدير المسؤولية الاجتماعية", email: "csr@batelco.com.bh", phone: "+973 1700 5000", website: "batelco.com.bh", startDate: "2023-01-01", endDate: "2025-12-31", status: "active", priority: "medium", areas: ["رعاية مالية", "بنية تحتية رقمية", "تدريب تقني"], value: 15000, currency: "BHD" },
  { id: "p4", nameAr: "الجمعية الملكية للعلوم", nameEn: "Royal Society of Sciences", category: "international", logoUrl: "https://images.unsplash.com/photo-1568992687947-868a62a9f521?w=80&h=80&fit=crop", country: "المملكة المتحدة", city: "لندن", contactPerson: "Dr. Sarah Johnson", contactTitle: "International Relations Director", email: "intl@royalsociety.org", phone: "+44 20 7451 2500", website: "royalsociety.org", startDate: "2024-03-01", status: "under_negotiation", priority: "high", areas: ["نشر علمي", "برامج بحثية مشتركة", "تبادل الخبرات"] },
  { id: "p5", nameAr: "منظمة رجال الأعمال البحرينيين", nameEn: "Bahrain Businessmen Association", category: "ngo", logoUrl: "https://images.unsplash.com/photo-1541746972996-4e0b0f43e02a?w=80&h=80&fit=crop", country: "البحرين", city: "المنامة", contactPerson: "أ. محمد العريض", contactTitle: "رئيس لجنة الابتكار", email: "info@bba.bh", phone: "+973 1700 2222", startDate: "2024-06-01", endDate: "2026-06-01", status: "active", priority: "medium", areas: ["ريادة الأعمال", "استثمار الاختراعات", "ربط الباحثين بالسوق"] },
];

function getPartnerships(): Partnership[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.PARTNERSHIPS_DATA);
    if (stored) {
      const parsed = JSON.parse(stored);
      if (Array.isArray(parsed) && parsed.length > 0) {
        // Sanitize: ensure each item has required fields
        return parsed.map((p: any) => ({
          ...p,
          category: p.category in CATEGORY_CONFIG ? p.category : "other",
          status: p.status in STATUS_CONFIG ? p.status : "pending",
          priority: p.priority in PRIORITY_CONFIG ? p.priority : "medium",
          areas: Array.isArray(p.areas) ? p.areas : [],
          nameAr: p.nameAr || p.nameEn || "بدون اسم",
          nameEn: p.nameEn || p.nameAr || "Unnamed",
          contactPerson: p.contactPerson || "",
          email: p.email || "",
          phone: p.phone || "",
          country: p.country || "البحرين",
          startDate: p.startDate || new Date().toISOString().split("T")[0],
        }));
      }
    }
    localStorage.setItem(STORAGE_KEYS.PARTNERSHIPS_DATA, JSON.stringify(DEFAULT_PARTNERSHIPS));
    return DEFAULT_PARTNERSHIPS;
  } catch {
    return DEFAULT_PARTNERSHIPS;
  }
}

function savePartnerships(data: Partnership[]) {
  try {
    localStorage.setItem(STORAGE_KEYS.PARTNERSHIPS_DATA, JSON.stringify(data));
    window.dispatchEvent(new Event("brains_data_changed"));
  } catch {}
}

const EMPTY_FORM: Partial<Partnership> = {
  nameAr: "", nameEn: "", category: "academic", country: "البحرين", contactPerson: "", contactTitle: "",
  email: "", phone: "", website: "", startDate: new Date().toISOString().split("T")[0],
  status: "pending", priority: "medium", areas: [], notes: "", benefits: "", obligations: "",
};

export default function PartnershipsPage() {
  const { t, language } = useApp();
  const [partnerships, setPartnerships] = useState<Partnership[]>(() => {
    try { return getPartnerships(); } catch { return DEFAULT_PARTNERSHIPS; }
  });
  const [search, setSearch] = useState("");
  const [filterCat, setFilterCat] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");
  const [showForm, setShowForm] = useState(false);
  const [editItem, setEditItem] = useState<Partnership | null>(null);
  const [viewItem, setViewItem] = useState<Partnership | null>(null);
  const [form, setForm] = useState<Partial<Partnership>>(EMPTY_FORM);
  const [areaInput, setAreaInput] = useState("");
  const [uploading, setUploading] = useState(false);
  const [showRequestForm, setShowRequestForm] = useState(false);
  const [requestForm, setRequestForm] = useState({ orgName: "", category: "academic", purpose: "", expectedBenefits: "", contactPerson: "", email: "", phone: "" });

  const filtered = partnerships.filter(p => {
    const name = language === "ar" ? p.nameAr : p.nameEn;
    return name.toLowerCase().includes(search.toLowerCase()) &&
      (filterCat === "all" || p.category === filterCat) &&
      (filterStatus === "all" || p.status === filterStatus);
  });

  const stats = {
    total: partnerships.length,
    active: partnerships.filter(p => p.status === "active").length,
    expiringSoon: partnerships.filter(p => {
      if (!p.endDate) return false;
      const days = (new Date(p.endDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24);
      return days > 0 && days < 90;
    }).length,
    totalValue: partnerships.filter(p => p.value).reduce((s, p) => s + (p.value || 0), 0),
  };

  const openAdd = () => { setEditItem(null); setForm({ ...EMPTY_FORM }); setAreaInput(""); setShowForm(true); };
  const openEdit = (p: Partnership) => { setEditItem(p); setForm({ ...p }); setAreaInput(""); setShowForm(true); };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const path = `partnerships/logos/${Date.now()}.${file.name.split(".").pop()}`;
      const { error } = await supabase.storage.from("brains-files").upload(path, file);
      if (!error) {
        const { data } = supabase.storage.from("brains-files").getPublicUrl(path);
        setForm(f => ({ ...f, logoUrl: data.publicUrl }));
      }
    } finally { setUploading(false); }
  };

  const handleAgreementUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const path = `partnerships/agreements/${Date.now()}-${file.name}`;
      const { error } = await supabase.storage.from("brains-files").upload(path, file);
      if (!error) {
        const { data } = supabase.storage.from("brains-files").getPublicUrl(path);
        setForm(f => ({ ...f, agreementFile: data.publicUrl }));
      }
    } finally { setUploading(false); }
  };

  const handleSave = () => {
    if (!form.nameAr?.trim() || !form.nameEn?.trim()) return;
    if (editItem) {
      const updated = partnerships.map(p => p.id === editItem.id ? { ...p, ...form } as Partnership : p);
      setPartnerships(updated); savePartnerships(updated);
    } else {
      const newP: Partnership = { id: `prt_${Date.now()}`, ...EMPTY_FORM, ...form } as Partnership;
      const updated = [newP, ...partnerships];
      setPartnerships(updated); savePartnerships(updated);
    }
    setShowForm(false);
  };

  const handleDelete = (id: string) => {
    if (!confirm(t("حذف هذه الشراكة؟", "Delete this partnership?"))) return;
    const updated = partnerships.filter(p => p.id !== id);
    setPartnerships(updated); savePartnerships(updated);
    if (viewItem?.id === id) setViewItem(null);
  };

  const addArea = () => {
    if (areaInput.trim()) { setForm(f => ({ ...f, areas: [...(f.areas || []), areaInput.trim()] })); setAreaInput(""); }
  };

  const submitRequest = () => {
    if (!requestForm.orgName.trim() || !requestForm.email.trim()) return;
    const newP: Partnership = {
      id: `prt_req_${Date.now()}`,
      nameAr: requestForm.orgName,
      nameEn: requestForm.orgName,
      category: requestForm.category || "other",
      country: "غير محدد",
      contactPerson: requestForm.contactPerson,
      email: requestForm.email,
      phone: requestForm.phone,
      startDate: new Date().toISOString().split("T")[0],
      status: "pending",
      priority: "medium",
      areas: [],
      notes: requestForm.purpose,
      requestForm: {
        submittedBy: requestForm.contactPerson,
        submittedAt: new Date().toISOString(),
        purpose: requestForm.purpose,
        expectedBenefits: requestForm.expectedBenefits,
        status: "pending",
      }
    };
    const updated = [newP, ...partnerships];
    setPartnerships(updated); savePartnerships(updated);
    setShowRequestForm(false);
    setRequestForm({ orgName: "", category: "academic", purpose: "", expectedBenefits: "", contactPerson: "", email: "", phone: "" });
    alert(t("تم إرسال طلب الشراكة بنجاح! سيتم مراجعته قريباً.", "Partnership request submitted successfully! It will be reviewed soon."));
  };

  const isExpiringSoon = (p: Partnership) => {
    if (!p.endDate) return false;
    const days = (new Date(p.endDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24);
    return days > 0 && days < 90;
  };

  return (
    <div className="space-y-6 animate-slide-in">
      <div className="page-header flex flex-col sm:flex-row sm:items-center gap-4">
        <div>
          <h1 className="section-title flex items-center gap-2"><Handshake className="w-6 h-6 text-primary" />{t("الشراكات والتعاون المؤسسي", "Institutional Partnerships")}</h1>
          <p className="section-subtitle">{t("إدارة شاملة للشراكات مع تصنيفها وتتبع الاتفاقيات وطلبات الشراكة الجديدة", "Comprehensive partnership management with classification, agreement tracking and new requests")}</p>
        </div>
        <div className="flex gap-2 sm:ms-auto">
          <button onClick={() => setShowRequestForm(true)} className="btn-outline text-sm py-2 gap-1"><FileText className="w-4 h-4" />{t("طلب شراكة", "Request Partnership")}</button>
          <button onClick={openAdd} className="btn-primary text-sm py-2 gap-1"><Plus className="w-4 h-4" />{t("شراكة جديدة", "New Partnership")}</button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { icon: Handshake, label: t("إجمالي الشراكات", "Total Partnerships"), value: stats.total, color: "text-blue-600", bg: "bg-blue-500/10" },
          { icon: Check, label: t("شراكات نشطة", "Active Partnerships"), value: stats.active, color: "text-emerald-600", bg: "bg-emerald-500/10" },
          { icon: AlertCircle, label: t("تنتهي قريباً", "Expiring Soon"), value: stats.expiringSoon, color: "text-amber-600", bg: "bg-amber-500/10" },
          { icon: TrendingUp, label: t("إجمالي القيمة (BD)", "Total Value (BD)"), value: stats.totalValue.toLocaleString(), color: "text-purple-600", bg: "bg-purple-500/10" },
        ].map(s => (
          <div key={s.label} className="stat-card">
            <div className={`w-11 h-11 rounded-xl ${s.bg} flex items-center justify-center mb-3`}><s.icon className={`w-5 h-5 ${s.color}`} /></div>
            <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
            <p className="text-xs text-muted-foreground">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Category Filter Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {[{ key: "all", ar: "الكل", en: "All" }, ...Object.entries(CATEGORY_CONFIG).map(([k, v]) => ({ key: k, ar: v.ar, en: v.en }))].map(cat => {
          const cfg = cat.key !== "all" ? getCat(cat.key) : null;
          return (
            <button key={cat.key} onClick={() => setFilterCat(cat.key)}
                    className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${filterCat === cat.key ? "bg-primary text-white" : "bg-card border border-border text-muted-foreground hover:bg-muted"}`}>
              {cfg && <span>{cfg.icon}</span>}
              {t(cat.ar, cat.en)} ({cat.key === "all" ? partnerships.length : partnerships.filter(p => p.category === cat.key).length})
            </button>
          );
        })}
      </div>

      {/* Search + Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute start-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input type="text" placeholder={t("بحث في الشراكات...", "Search partnerships...")} value={search} onChange={e => setSearch(e.target.value)} className="form-input ps-9 py-2.5 text-sm" />
        </div>
        <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} className="form-input py-2.5 text-sm w-full sm:w-40">
          <option value="all">{t("جميع الحالات", "All Status")}</option>
          {Object.entries(STATUS_CONFIG).map(([k, v]) => <option key={k} value={k}>{t(v.ar, v.en)}</option>)}
        </select>
      </div>

      {/* Partnership Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map(p => {
          const cat = getCat(p.category);
          const sts = getSts(p.status);
          const pri = getPri(p.priority);
          const expiring = isExpiringSoon(p);
          return (
            <div key={p.id} className={`rounded-2xl border ${expiring ? "border-amber-400/50" : "border-border"} bg-card p-5 card-hover group relative`}>
              {expiring && (
                <div className="absolute top-3 end-3 flex items-center gap-1 bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 rounded-full px-2 py-0.5 text-[10px] font-semibold">
                  <AlertCircle className="w-3 h-3" />{t("تنتهي قريباً", "Expiring Soon")}
                </div>
              )}
              <div className="flex items-start gap-3 mb-4">
                {p.logoUrl ? (
                  <img src={p.logoUrl} alt={p.nameEn} className="w-14 h-14 rounded-xl object-cover border border-border shrink-0" />
                ) : (
                  <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center text-2xl shrink-0">{cat.icon}</div>
                )}
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-foreground text-sm leading-snug">{language === "ar" ? p.nameAr : p.nameEn}</h3>
                  <p className="text-xs text-muted-foreground mt-0.5">{p.country}{p.city ? ` - ${p.city}` : ""}</p>
                  <div className="flex gap-1.5 mt-1.5">
                    <span className={`badge text-[10px] ${cat.color}`}>{t(cat.ar, cat.en)}</span>
                    <span className={`badge text-[10px] ${sts.cls}`}>{t(sts.ar, sts.en)}</span>
                  </div>
                </div>
              </div>

              {/* Priority & Value */}
              <div className="flex items-center gap-3 mb-3 text-xs">
                <span className={`flex items-center gap-1 font-semibold ${pri.color}`}>
                  <Star className="w-3 h-3" />{t(pri.ar, pri.en)}
                </span>
                {p.value && <span className="text-muted-foreground">{p.value.toLocaleString()} {p.currency || "BD"}</span>}
                {p.agreementFile && <a href={p.agreementFile} target="_blank" rel="noopener noreferrer" className="text-primary flex items-center gap-1"><FileText className="w-3 h-3" />{t("الاتفاقية", "Agreement")}</a>}
              </div>

              {/* Contact */}
              <div className="space-y-1.5 text-xs text-muted-foreground mb-3">
                {p.contactPerson && <div className="flex items-center gap-1.5"><Users className="w-3 h-3" />{p.contactPerson}{p.contactTitle ? ` - ${p.contactTitle}` : ""}</div>}
                {p.email && <div className="flex items-center gap-1.5"><Mail className="w-3 h-3" />{p.email}</div>}
                {p.website && <div className="flex items-center gap-1.5"><Globe className="w-3 h-3" /><a href={`https://${p.website}`} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">{p.website}</a></div>}
              </div>

              {/* Dates */}
              <div className="flex items-center gap-2 text-xs text-muted-foreground mb-3">
                <Calendar className="w-3 h-3" />
                <span>{p.startDate ? new Date(p.startDate).toLocaleDateString(language === "ar" ? "ar-BH" : "en-BH") : "—"}</span>
                {p.endDate && <><span>→</span><span className={expiring ? "text-amber-500 font-semibold" : ""}>{new Date(p.endDate).toLocaleDateString(language === "ar" ? "ar-BH" : "en-BH")}</span></>}
              </div>

              {/* Areas */}
              {(p.areas || []).length > 0 && (
                <div className="flex flex-wrap gap-1 mb-3">
                  {(p.areas || []).slice(0, 3).map(a => <span key={a} className="px-2 py-0.5 bg-muted rounded-full text-[10px] text-muted-foreground">{a}</span>)}
                  {(p.areas || []).length > 3 && <span className="px-2 py-0.5 bg-muted rounded-full text-[10px] text-muted-foreground">+{p.areas.length - 3}</span>}
                </div>
              )}

              {/* Actions */}
              <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button onClick={() => setViewItem(p)} className="flex-1 btn-outline text-xs py-1.5 gap-1"><Eye className="w-3.5 h-3.5" />{t("تفاصيل", "Details")}</button>
                <button onClick={() => openEdit(p)} className="p-2 rounded-lg hover:bg-muted text-muted-foreground hover:text-primary"><Edit className="w-3.5 h-3.5" /></button>
                <button onClick={() => handleDelete(p.id)} className="p-2 rounded-lg hover:bg-red-500/10 text-muted-foreground hover:text-destructive"><Trash2 className="w-3.5 h-3.5" /></button>
              </div>
            </div>
          );
        })}
        {filtered.length === 0 && (
          <div className="col-span-full text-center py-16 text-muted-foreground">
            <Handshake className="w-12 h-12 mx-auto mb-3 opacity-20" />
            <p className="text-sm">{t("لا توجد شراكات مطابقة", "No matching partnerships")}</p>
          </div>
        )}
      </div>

      {/* Detail View Modal */}
      {viewItem && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-card rounded-2xl border border-border p-6 w-full max-w-2xl shadow-2xl my-4 animate-slide-in">
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-bold text-foreground text-lg">{language === "ar" ? viewItem.nameAr : viewItem.nameEn}</h3>
              <button onClick={() => setViewItem(null)}><X className="w-4 h-4 text-muted-foreground" /></button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  {viewItem.logoUrl ? (
                    <img src={viewItem.logoUrl} alt="" className="w-16 h-16 rounded-xl object-cover border" />
                  ) : (
                    <div className="w-16 h-16 rounded-xl bg-primary/10 flex items-center justify-center text-3xl">{getCat(viewItem.category).icon}</div>
                  )}
                  <div>
                    <div className="flex gap-1.5">
                      <span className={`badge text-xs ${getCat(viewItem.category).color}`}>{t(getCat(viewItem.category).ar, getCat(viewItem.category).en)}</span>
                      <span className={`badge text-xs ${getSts(viewItem.status).cls}`}>{t(getSts(viewItem.status).ar, getSts(viewItem.status).en)}</span>
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">{viewItem.country}{viewItem.city ? ` — ${viewItem.city}` : ""}</p>
                  </div>
                </div>
                <div className="space-y-2 text-sm">
                  {viewItem.contactPerson && <div className="flex items-start gap-2"><Users className="w-4 h-4 text-muted-foreground mt-0.5 shrink-0" /><div><p className="text-[10px] text-muted-foreground">{t("جهة التواصل", "Contact")}</p><p className="text-xs text-foreground">{viewItem.contactPerson}{viewItem.contactTitle ? ` (${viewItem.contactTitle})` : ""}</p></div></div>}
                  {viewItem.email && <div className="flex items-start gap-2"><Mail className="w-4 h-4 text-muted-foreground mt-0.5 shrink-0" /><div><p className="text-[10px] text-muted-foreground">{t("البريد", "Email")}</p><p className="text-xs text-foreground">{viewItem.email}</p></div></div>}
                  {viewItem.phone && <div className="flex items-start gap-2"><Phone className="w-4 h-4 text-muted-foreground mt-0.5 shrink-0" /><div><p className="text-[10px] text-muted-foreground">{t("الهاتف", "Phone")}</p><p className="text-xs text-foreground">{viewItem.phone}</p></div></div>}
                  {viewItem.website && <div className="flex items-start gap-2"><Globe className="w-4 h-4 text-muted-foreground mt-0.5 shrink-0" /><div><p className="text-[10px] text-muted-foreground">{t("الموقع", "Website")}</p><p className="text-xs text-foreground">{viewItem.website}</p></div></div>}
                </div>
              </div>
              <div className="space-y-4">
                {(viewItem.areas || []).length > 0 && (
                  <div>
                    <p className="text-xs font-semibold text-muted-foreground mb-1.5">{t("مجالات التعاون", "Cooperation Areas")}</p>
                    <div className="flex flex-wrap gap-1.5">{(viewItem.areas || []).map(a => <span key={a} className="px-2 py-1 bg-primary/10 text-primary rounded-lg text-xs">{a}</span>)}</div>
                  </div>
                )}
                {viewItem.benefits && <div><p className="text-xs font-semibold text-muted-foreground mb-1">{t("المزايا", "Benefits")}</p><p className="text-xs text-foreground">{viewItem.benefits}</p></div>}
                {viewItem.obligations && <div><p className="text-xs font-semibold text-muted-foreground mb-1">{t("الالتزامات", "Obligations")}</p><p className="text-xs text-foreground">{viewItem.obligations}</p></div>}
                {viewItem.notes && <div><p className="text-xs font-semibold text-muted-foreground mb-1">{t("ملاحظات", "Notes")}</p><p className="text-xs text-foreground">{viewItem.notes}</p></div>}
                {viewItem.agreementFile && <a href={viewItem.agreementFile} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-primary text-sm hover:underline"><FileText className="w-4 h-4" />{t("عرض وثيقة الاتفاقية", "View Agreement Document")}</a>}
              </div>
            </div>
            <div className="flex gap-2 mt-5">
              <button onClick={() => { setViewItem(null); openEdit(viewItem); }} className="btn-outline flex-1 gap-1"><Edit className="w-4 h-4" />{t("تعديل", "Edit")}</button>
              <button onClick={() => setViewItem(null)} className="btn-primary flex-1">{t("إغلاق", "Close")}</button>
            </div>
          </div>
        </div>
      )}

      {/* Add/Edit Form */}
      {showForm && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-card rounded-2xl border border-border p-6 w-full max-w-2xl shadow-2xl my-4 animate-slide-in">
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-bold text-foreground text-lg">{editItem ? t("تعديل الشراكة", "Edit Partnership") : t("شراكة مؤسسية جديدة", "New Institutional Partnership")}</h3>
              <button onClick={() => setShowForm(false)}><X className="w-4 h-4 text-muted-foreground" /></button>
            </div>
            <div className="space-y-4 max-h-[65vh] overflow-y-auto pe-1">
              {/* Logo Upload */}
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-xl border border-dashed border-border bg-muted/30 flex items-center justify-center overflow-hidden shrink-0">
                  {form.logoUrl ? <img src={form.logoUrl} alt="" className="w-full h-full object-cover" /> : <Building className="w-6 h-6 text-muted-foreground opacity-40" />}
                </div>
                <label className="btn-outline text-sm py-2 cursor-pointer gap-1.5 flex items-center">
                  <Upload className="w-4 h-4" />{uploading ? t("جاري الرفع...", "Uploading...") : t("رفع الشعار", "Upload Logo")}
                  <input type="file" accept="image/*" className="hidden" onChange={handleLogoUpload} disabled={uploading} />
                </label>
                {form.logoUrl && <button onClick={() => setForm(f => ({ ...f, logoUrl: "" }))} className="text-xs text-red-500 hover:underline">{t("حذف", "Remove")}</button>}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div><label className="block text-xs font-semibold mb-1 text-foreground">{t("الاسم بالعربية", "Arabic Name")} *</label><input dir="rtl" type="text" value={form.nameAr || ""} onChange={e => setForm(f => ({ ...f, nameAr: e.target.value }))} className="form-input text-sm" /></div>
                <div><label className="block text-xs font-semibold mb-1 text-foreground">{t("الاسم بالإنجليزية", "English Name")} *</label><input dir="ltr" type="text" value={form.nameEn || ""} onChange={e => setForm(f => ({ ...f, nameEn: e.target.value }))} className="form-input text-sm" /></div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div><label className="block text-xs font-semibold mb-1 text-foreground">{t("التصنيف", "Category")}</label>
                  <select value={form.category || "academic"} onChange={e => setForm(f => ({ ...f, category: e.target.value }))} className="form-input text-sm">
                    {Object.entries(CATEGORY_CONFIG).map(([k, v]) => <option key={k} value={k}>{t(v.ar, v.en)}</option>)}
                  </select></div>
                <div><label className="block text-xs font-semibold mb-1 text-foreground">{t("الدولة", "Country")}</label><input type="text" value={form.country || ""} onChange={e => setForm(f => ({ ...f, country: e.target.value }))} className="form-input text-sm" /></div>
                <div><label className="block text-xs font-semibold mb-1 text-foreground">{t("المدينة", "City")}</label><input type="text" value={form.city || ""} onChange={e => setForm(f => ({ ...f, city: e.target.value }))} className="form-input text-sm" /></div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="block text-xs font-semibold mb-1 text-foreground">{t("جهة التواصل", "Contact Person")}</label><input type="text" value={form.contactPerson || ""} onChange={e => setForm(f => ({ ...f, contactPerson: e.target.value }))} className="form-input text-sm" /></div>
                <div><label className="block text-xs font-semibold mb-1 text-foreground">{t("المسمى الوظيفي", "Job Title")}</label><input type="text" value={form.contactTitle || ""} onChange={e => setForm(f => ({ ...f, contactTitle: e.target.value }))} className="form-input text-sm" /></div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="block text-xs font-semibold mb-1 text-foreground">{t("البريد الإلكتروني", "Email")}</label><input type="email" dir="ltr" value={form.email || ""} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} className="form-input text-sm" /></div>
                <div><label className="block text-xs font-semibold mb-1 text-foreground">{t("الهاتف", "Phone")}</label><input type="tel" dir="ltr" value={form.phone || ""} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} className="form-input text-sm" /></div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="block text-xs font-semibold mb-1 text-foreground">{t("الموقع الإلكتروني", "Website")}</label><input type="text" dir="ltr" value={form.website || ""} onChange={e => setForm(f => ({ ...f, website: e.target.value }))} className="form-input text-sm" /></div>
                <div><label className="block text-xs font-semibold mb-1 text-foreground">{t("الأولوية", "Priority")}</label>
                  <select value={form.priority || "medium"} onChange={e => setForm(f => ({ ...f, priority: e.target.value }))} className="form-input text-sm">
                    {Object.entries(PRIORITY_CONFIG).map(([k, v]) => <option key={k} value={k}>{t(v.ar, v.en)}</option>)}
                  </select></div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div><label className="block text-xs font-semibold mb-1 text-foreground">{t("تاريخ البدء", "Start Date")}</label><input type="date" value={form.startDate || ""} onChange={e => setForm(f => ({ ...f, startDate: e.target.value }))} className="form-input text-sm" /></div>
                <div><label className="block text-xs font-semibold mb-1 text-foreground">{t("تاريخ الانتهاء", "End Date")}</label><input type="date" value={form.endDate || ""} onChange={e => setForm(f => ({ ...f, endDate: e.target.value }))} className="form-input text-sm" /></div>
                <div><label className="block text-xs font-semibold mb-1 text-foreground">{t("الحالة", "Status")}</label>
                  <select value={form.status || "pending"} onChange={e => setForm(f => ({ ...f, status: e.target.value }))} className="form-input text-sm">
                    {Object.entries(STATUS_CONFIG).map(([k, v]) => <option key={k} value={k}>{t(v.ar, v.en)}</option>)}
                  </select></div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="block text-xs font-semibold mb-1 text-foreground">{t("القيمة المالية", "Financial Value")}</label><input type="number" dir="ltr" value={form.value || ""} onChange={e => setForm(f => ({ ...f, value: Number(e.target.value) }))} className="form-input text-sm" /></div>
                <div><label className="block text-xs font-semibold mb-1 text-foreground">{t("العملة", "Currency")}</label><input type="text" dir="ltr" value={form.currency || "BHD"} onChange={e => setForm(f => ({ ...f, currency: e.target.value }))} className="form-input text-sm" /></div>
              </div>
              {/* Areas */}
              <div>
                <label className="block text-xs font-semibold mb-1 text-foreground">{t("مجالات التعاون", "Cooperation Areas")}</label>
                <div className="flex gap-2">
                  <input type="text" value={areaInput} onChange={e => setAreaInput(e.target.value)} onKeyDown={e => e.key === "Enter" && addArea()} className="form-input text-sm flex-1" placeholder={t("أدخل مجال ثم Enter", "Enter area then Enter")} />
                  <button onClick={addArea} className="btn-outline text-sm py-2 px-3">{t("إضافة", "Add")}</button>
                </div>
                {(form.areas || []).length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {(form.areas || []).map((a, i) => (
                      <span key={i} className="flex items-center gap-1 px-2 py-0.5 bg-primary/10 text-primary rounded-full text-xs">
                        {a}<button onClick={() => setForm(f => ({ ...f, areas: (f.areas || []).filter((_, idx) => idx !== i) }))}><X className="w-3 h-3" /></button>
                      </span>
                    ))}
                  </div>
                )}
              </div>
              <div><label className="block text-xs font-semibold mb-1 text-foreground">{t("المزايا", "Benefits")}</label><textarea value={form.benefits || ""} onChange={e => setForm(f => ({ ...f, benefits: e.target.value }))} className="form-input resize-none h-16 text-sm" /></div>
              <div><label className="block text-xs font-semibold mb-1 text-foreground">{t("الالتزامات", "Obligations")}</label><textarea value={form.obligations || ""} onChange={e => setForm(f => ({ ...f, obligations: e.target.value }))} className="form-input resize-none h-16 text-sm" /></div>
              <div><label className="block text-xs font-semibold mb-1 text-foreground">{t("ملاحظات", "Notes")}</label><textarea value={form.notes || ""} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} className="form-input resize-none h-16 text-sm" /></div>
              <div>
                <label className="block text-xs font-semibold mb-1 text-foreground">{t("وثيقة الاتفاقية", "Agreement Document")}</label>
                {form.agreementFile ? (
                  <div className="flex items-center gap-2">
                    <a href={form.agreementFile} target="_blank" rel="noopener noreferrer" className="text-primary text-xs hover:underline flex items-center gap-1"><FileText className="w-3.5 h-3.5" />{t("عرض الوثيقة", "View Document")}</a>
                    <button onClick={() => setForm(f => ({ ...f, agreementFile: "" }))} className="text-xs text-red-500 hover:underline">{t("إزالة", "Remove")}</button>
                  </div>
                ) : (
                  <label className="btn-outline text-xs py-2 cursor-pointer gap-1.5 flex items-center w-fit">
                    <Upload className="w-3.5 h-3.5" />{uploading ? t("جاري الرفع...", "Uploading...") : t("رفع الاتفاقية", "Upload Agreement")}
                    <input type="file" accept=".pdf,.doc,.docx" className="hidden" onChange={handleAgreementUpload} disabled={uploading} />
                  </label>
                )}
              </div>
            </div>
            <div className="flex gap-3 mt-5">
              <button onClick={() => setShowForm(false)} className="btn-outline flex-1">{t("إلغاء", "Cancel")}</button>
              <button onClick={handleSave} className="btn-primary flex-1 gap-2"><Check className="w-4 h-4" />{editItem ? t("تحديث", "Update") : t("إنشاء الشراكة", "Create Partnership")}</button>
            </div>
          </div>
        </div>
      )}

      {/* Partnership Request Form */}
      {showRequestForm && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-card rounded-2xl border border-border p-6 w-full max-w-lg shadow-2xl my-4 animate-slide-in">
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-bold text-foreground text-lg">{t("نموذج طلب الشراكة", "Partnership Request Form")}</h3>
              <button onClick={() => setShowRequestForm(false)}><X className="w-4 h-4 text-muted-foreground" /></button>
            </div>
            <div className="space-y-3">
              <div><label className="block text-xs font-semibold mb-1 text-foreground">{t("اسم المؤسسة / الجهة", "Organization Name")} *</label><input type="text" value={requestForm.orgName} onChange={e => setRequestForm(f => ({ ...f, orgName: e.target.value }))} className="form-input text-sm" /></div>
              <div><label className="block text-xs font-semibold mb-1 text-foreground">{t("نوع الشراكة", "Partnership Type")}</label>
                <select value={requestForm.category} onChange={e => setRequestForm(f => ({ ...f, category: e.target.value }))} className="form-input text-sm">
                  {Object.entries(CATEGORY_CONFIG).map(([k, v]) => <option key={k} value={k}>{t(v.ar, v.en)}</option>)}
                </select></div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="block text-xs font-semibold mb-1 text-foreground">{t("جهة التواصل", "Contact Person")}</label><input type="text" value={requestForm.contactPerson} onChange={e => setRequestForm(f => ({ ...f, contactPerson: e.target.value }))} className="form-input text-sm" /></div>
                <div><label className="block text-xs font-semibold mb-1 text-foreground">{t("البريد الإلكتروني", "Email")} *</label><input type="email" dir="ltr" value={requestForm.email} onChange={e => setRequestForm(f => ({ ...f, email: e.target.value }))} className="form-input text-sm" /></div>
              </div>
              <div><label className="block text-xs font-semibold mb-1 text-foreground">{t("الهدف من الشراكة", "Partnership Purpose")}</label><textarea value={requestForm.purpose} onChange={e => setRequestForm(f => ({ ...f, purpose: e.target.value }))} className="form-input resize-none h-20 text-sm" /></div>
              <div><label className="block text-xs font-semibold mb-1 text-foreground">{t("الفوائد المتوقعة", "Expected Benefits")}</label><textarea value={requestForm.expectedBenefits} onChange={e => setRequestForm(f => ({ ...f, expectedBenefits: e.target.value }))} className="form-input resize-none h-16 text-sm" /></div>
            </div>
            <div className="flex gap-3 mt-5">
              <button onClick={() => setShowRequestForm(false)} className="btn-outline flex-1">{t("إلغاء", "Cancel")}</button>
              <button onClick={submitRequest} className="btn-primary flex-1 gap-2"><Send className="w-4 h-4" />{t("إرسال الطلب", "Submit Request")}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
