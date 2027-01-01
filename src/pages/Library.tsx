import { useState } from "react";
import {
  Search, Plus, Download, Eye, Library, BookOpen, Video, FileText,
  Edit, Trash2, X, Check, Upload, Filter, TrendingUp, Star,
  Clock, RotateCcw, ChevronRight, Tag, User, Calendar
} from "lucide-react";
import { useApp } from "@/contexts/AppContext";
import { STORAGE_KEYS } from "@/constants";
import { createClient } from "@supabase/supabase-js";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

const supabase = createClient(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_ANON_KEY);

interface LibraryItem {
  id: string;
  titleAr: string;
  titleEn: string;
  type: "book" | "research" | "journal" | "video" | "document" | "thesis";
  author: string;
  year: string;
  language: "ar" | "en";
  downloads: number;
  views: number;
  field: string;
  category?: string;
  access: "public" | "members" | "admin";
  fileSize?: string;
  thumbnail?: string;
  fileUrl?: string;
  abstract?: string;
  doi?: string;
  isbn?: string;
  keywords?: string;
  publisher?: string;
  rating?: number;
}

interface LendingRecord {
  id: string;
  itemId: string;
  itemTitle: string;
  borrowerName: string;
  borrowerEmail: string;
  borrowDate: string;
  dueDate: string;
  returnDate?: string;
  status: "active" | "returned" | "overdue";
}

const TYPE_CONFIG = {
  book: { ar: "كتاب", en: "Book", icon: BookOpen, color: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400" },
  research: { ar: "بحث", en: "Research", icon: FileText, color: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400" },
  journal: { ar: "مجلة", en: "Journal", icon: Library, color: "bg-teal-100 text-teal-700 dark:bg-teal-900/30 dark:text-teal-400" },
  video: { ar: "فيديو", en: "Video", icon: Video, color: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400" },
  document: { ar: "وثيقة", en: "Document", icon: FileText, color: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400" },
  thesis: { ar: "رسالة", en: "Thesis", icon: BookOpen, color: "bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400" },
};

const FIELD_CATEGORIES = {
  "العلوم والتقنية": ["الذكاء الاصطناعي", "تعلم الآلة", "الحوسبة", "الهندسة", "الطاقة المتجددة"],
  "العلوم الطبيعية": ["الأحياء", "الكيمياء", "الفيزياء", "الرياضيات"],
  "العلوم الإنسانية": ["التاريخ", "اللغويات", "الفلسفة", "الاقتصاد"],
  "الطب والصحة": ["الطب", "الصيدلة", "التمريض", "الصحة العامة"],
  "البحث العلمي": ["منهجية البحث", "الإحصاء", "التحليل"],
};

const INITIAL_LIBRARY: LibraryItem[] = [
  { id: "l1", titleAr: "أسس البحث العلمي في العلوم التطبيقية", titleEn: "Foundations of Scientific Research in Applied Sciences", type: "book", author: "د. فاطمة علي النعيمي", year: "2023", language: "ar", downloads: 1245, views: 3892, field: "البحث العلمي", category: "البحث العلمي", access: "members", fileSize: "4.2 MB", thumbnail: "https://images.unsplash.com/photo-1532012197267-da84d127e765?w=100&h=140&fit=crop", abstract: "كتاب شامل يغطي منهجيات البحث العلمي في التخصصات التطبيقية.", keywords: "بحث علمي، منهجية، تطبيقي", publisher: "دار الكتاب العلمي", rating: 4.8 },
  { id: "l2", titleAr: "الذكاء الاصطناعي في خدمة البحث العلمي", titleEn: "Artificial Intelligence in Scientific Research", type: "research", author: "د. محمد يوسف الخاجة", year: "2024", language: "ar", downloads: 892, views: 2341, field: "الذكاء الاصطناعي", category: "العلوم والتقنية", access: "public", fileSize: "2.1 MB", thumbnail: "https://images.unsplash.com/photo-1677442136019-21780ecad995?w=100&h=140&fit=crop", doi: "10.1234/brains.2024.001", rating: 4.5 },
  { id: "l3", titleAr: "مجلة البحرين للعلوم والتكنولوجيا - العدد 15", titleEn: "Bahrain Journal of Science and Technology - Issue 15", type: "journal", author: "هيئة التحرير", year: "2024", language: "ar", downloads: 567, views: 1876, field: "متعدد التخصصات", access: "members", fileSize: "8.7 MB", thumbnail: "https://images.unsplash.com/photo-1461360228754-6e81c478b882?w=100&h=140&fit=crop", rating: 4.2 },
  { id: "l4", titleAr: "رسالة دكتوراه: تطبيقات blockchain في إدارة الهوية الرقمية", titleEn: "PhD Thesis: Blockchain Applications in Digital Identity Management", type: "thesis", author: "م. سارة أحمد الدوسري", year: "2023", language: "en", downloads: 234, views: 890, field: "تقنية المعلومات", category: "العلوم والتقنية", access: "members", fileSize: "5.8 MB", thumbnail: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=100&h=140&fit=crop", rating: 4.6 },
];

const DEFAULT_LENDING: LendingRecord[] = [
  { id: "lr1", itemId: "l1", itemTitle: "أسس البحث العلمي في العلوم التطبيقية", borrowerName: "أ. خالد العلي", borrowerEmail: "khalid@brains.bh", borrowDate: "2025-06-01", dueDate: "2025-07-01", status: "active" },
  { id: "lr2", itemId: "l3", itemTitle: "مجلة البحرين للعلوم - العدد 15", borrowerName: "د. نورة المحمد", borrowerEmail: "noura@brains.bh", borrowDate: "2025-05-10", dueDate: "2025-06-10", returnDate: "2025-06-08", status: "returned" },
];

function getLibrary(): LibraryItem[] {
  const stored = localStorage.getItem(STORAGE_KEYS.LIBRARY_DATA);
  if (stored) return JSON.parse(stored);
  localStorage.setItem(STORAGE_KEYS.LIBRARY_DATA, JSON.stringify(INITIAL_LIBRARY));
  return INITIAL_LIBRARY;
}
function saveLibrary(d: LibraryItem[]) {
  localStorage.setItem(STORAGE_KEYS.LIBRARY_DATA, JSON.stringify(d));
  window.dispatchEvent(new Event("brains_data_changed"));
}
function getLending(): LendingRecord[] {
  const stored = localStorage.getItem("brains_lending");
  if (stored) return JSON.parse(stored);
  localStorage.setItem("brains_lending", JSON.stringify(DEFAULT_LENDING));
  return DEFAULT_LENDING;
}
function saveLending(d: LendingRecord[]) {
  localStorage.setItem("brains_lending", JSON.stringify(d));
}

const EMPTY_FORM: Partial<LibraryItem> = {
  titleAr: "", titleEn: "", type: "book", author: "", year: new Date().getFullYear().toString(),
  language: "ar", downloads: 0, views: 0, field: "", category: "", access: "members",
  abstract: "", keywords: "", publisher: "",
};

type LibTab = "catalog" | "lending" | "stats";

export default function LibraryPage() {
  const { t, language } = useApp();
  const [items, setItems] = useState<LibraryItem[]>(getLibrary);
  const [lending, setLending] = useState<LendingRecord[]>(getLending);
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [filterField, setFilterField] = useState("all");
  const [filterYear, setFilterYear] = useState("all");
  const [filterLang, setFilterLang] = useState("all");
  const [activeTab, setActiveTab] = useState<LibTab>("catalog");
  const [showForm, setShowForm] = useState(false);
  const [showLendForm, setShowLendForm] = useState(false);
  const [editItem, setEditItem] = useState<LibraryItem | null>(null);
  const [lendItem, setLendItem] = useState<LibraryItem | null>(null);
  const [form, setForm] = useState<Partial<LibraryItem>>(EMPTY_FORM);
  const [lendForm, setLendForm] = useState({ borrowerName: "", borrowerEmail: "", dueDate: "" });
  const [uploading, setUploading] = useState(false);
  const [viewItem, setViewItem] = useState<LibraryItem | null>(null);

  const years = [...new Set(items.map(i => i.year))].sort((a, b) => Number(b) - Number(a));
  const fields = [...new Set(items.map(i => i.field))].filter(Boolean);

  const filtered = items.filter(item => {
    const title = language === "ar" ? item.titleAr : item.titleEn;
    const matchSearch = !search || title.toLowerCase().includes(search.toLowerCase()) || item.author.toLowerCase().includes(search.toLowerCase()) || (item.keywords || "").toLowerCase().includes(search.toLowerCase()) || (item.publisher || "").toLowerCase().includes(search.toLowerCase());
    const matchType = filterType === "all" || item.type === filterType;
    const matchField = filterField === "all" || item.field === filterField;
    const matchYear = filterYear === "all" || item.year === filterYear;
    const matchLang = filterLang === "all" || item.language === filterLang;
    return matchSearch && matchType && matchField && matchYear && matchLang;
  });

  const totalStats = {
    total: items.length,
    downloads: items.reduce((s, i) => s + i.downloads, 0),
    views: items.reduce((s, i) => s + i.views, 0),
    topDownloaded: [...items].sort((a, b) => b.downloads - a.downloads).slice(0, 5),
  };

  const statsData = Object.entries(TYPE_CONFIG).map(([key, val]) => ({
    type: t(val.ar, val.en),
    count: items.filter(i => i.type === key).length,
  })).filter(d => d.count > 0);

  const openAdd = () => { setEditItem(null); setForm({ ...EMPTY_FORM }); setShowForm(true); };
  const openEdit = (item: LibraryItem) => { setEditItem(item); setForm({ ...item }); setShowForm(true); };

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]; if (!file) return;
    setUploading(true);
    try {
      const path = `library/covers/${Date.now()}.${file.name.split(".").pop()}`;
      const { error } = await supabase.storage.from("brains-files").upload(path, file);
      if (!error) { const { data } = supabase.storage.from("brains-files").getPublicUrl(path); setForm(f => ({ ...f, thumbnail: data.publicUrl })); }
    } finally { setUploading(false); }
  };
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]; if (!file) return;
    setUploading(true);
    try {
      const path = `library/files/${Date.now()}-${file.name}`;
      const { error } = await supabase.storage.from("brains-files").upload(path, file);
      if (!error) { const { data } = supabase.storage.from("brains-files").getPublicUrl(path); setForm(f => ({ ...f, fileUrl: data.publicUrl, fileSize: `${(file.size / 1024 / 1024).toFixed(1)} MB` })); }
    } finally { setUploading(false); }
  };

  const handleSave = () => {
    if (!form.titleAr?.trim()) return;
    if (editItem) {
      const updated = items.map(i => i.id === editItem.id ? { ...i, ...form } as LibraryItem : i);
      setItems(updated); saveLibrary(updated);
    } else {
      const newItem: LibraryItem = { id: `lib_${Date.now()}`, titleAr: form.titleAr || "", titleEn: form.titleEn || "", type: form.type || "book", author: form.author || "", year: form.year || "", language: form.language || "ar", downloads: 0, views: 0, field: form.field || "", category: form.category, access: form.access || "members", fileSize: form.fileSize, thumbnail: form.thumbnail, fileUrl: form.fileUrl, abstract: form.abstract, keywords: form.keywords, publisher: form.publisher };
      const updated = [newItem, ...items];
      setItems(updated); saveLibrary(updated);
    }
    setShowForm(false);
  };

  const handleDelete = (id: string) => {
    if (!confirm(t("حذف هذا العنصر؟", "Delete this item?"))) return;
    const updated = items.filter(i => i.id !== id);
    setItems(updated); saveLibrary(updated);
    if (viewItem?.id === id) setViewItem(null);
  };

  const handleLend = () => {
    if (!lendItem || !lendForm.borrowerName || !lendForm.dueDate) return;
    const record: LendingRecord = {
      id: `lr_${Date.now()}`,
      itemId: lendItem.id,
      itemTitle: language === "ar" ? lendItem.titleAr : lendItem.titleEn,
      borrowerName: lendForm.borrowerName,
      borrowerEmail: lendForm.borrowerEmail,
      borrowDate: new Date().toISOString().split("T")[0],
      dueDate: lendForm.dueDate,
      status: "active",
    };
    const updated = [record, ...lending];
    setLending(updated); saveLending(updated);
    setShowLendForm(false);
    setLendForm({ borrowerName: "", borrowerEmail: "", dueDate: "" });
    setLendItem(null);
  };

  const handleReturn = (id: string) => {
    const updated = lending.map(l => l.id === id ? { ...l, status: "returned" as const, returnDate: new Date().toISOString().split("T")[0] } : l);
    setLending(updated); saveLending(updated);
  };

  const incrementView = (id: string) => {
    const updated = items.map(i => i.id === id ? { ...i, views: i.views + 1 } : i);
    setItems(updated); saveLibrary(updated);
  };
  const incrementDownload = (id: string) => {
    const updated = items.map(i => i.id === id ? { ...i, downloads: i.downloads + 1 } : i);
    setItems(updated); saveLibrary(updated);
    const item = items.find(i => i.id === id);
    if (item?.fileUrl) window.open(item.fileUrl, "_blank");
  };

  return (
    <div className="space-y-6 animate-slide-in">
      <div className="page-header flex flex-col sm:flex-row sm:items-center gap-4">
        <div>
          <h1 className="section-title flex items-center gap-2"><Library className="w-6 h-6 text-primary" />{t("المكتبة الرقمية المتكاملة", "Integrated Digital Library")}</h1>
          <p className="section-subtitle">{t("مستودع المعرفة العلمية مع بحث متقدم وإعارة رقمية وإحصائيات الاستخدام", "Scientific knowledge repository with advanced search, digital lending, and usage statistics")}</p>
        </div>
        <button onClick={openAdd} className="btn-primary gap-2 text-sm py-2 sm:ms-auto"><Plus className="w-4 h-4" />{t("إضافة مصدر", "Add Resource")}</button>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
        <div className="stat-card text-center py-3 col-span-1">
          <Library className="w-5 h-5 mx-auto mb-1 text-primary" />
          <p className="font-bold text-foreground text-sm">{items.length}</p>
          <p className="text-[10px] text-muted-foreground">{t("الكل", "All")}</p>
        </div>
        {Object.entries(TYPE_CONFIG).map(([key, val]) => {
          const count = items.filter(i => i.type === key).length;
          return (
            <button key={key} onClick={() => { setFilterType(filterType === key ? "all" : key); setActiveTab("catalog"); }}
                    className={`stat-card text-center py-3 cursor-pointer transition-all ${filterType === key ? "ring-2 ring-primary" : ""}`}>
              <val.icon className="w-5 h-5 mx-auto mb-1 text-muted-foreground" />
              <p className="font-bold text-foreground text-sm">{count}</p>
              <p className="text-[10px] text-muted-foreground">{t(val.ar, val.en)}</p>
            </button>
          );
        })}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-muted/40 rounded-2xl p-1">
        {[
          { id: "catalog", ar: "الفهرس", en: "Catalog", icon: Library },
          { id: "lending", ar: "الإعارة الرقمية", en: "Digital Lending", icon: RotateCcw },
          { id: "stats", ar: "الإحصائيات", en: "Statistics", icon: TrendingUp },
        ].map(tab => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id as LibTab)}
                  className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-sm font-medium transition-all ${activeTab === tab.id ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}>
            <tab.icon className="w-4 h-4" />{t(tab.ar, tab.en)}
            {tab.id === "lending" && lending.filter(l => l.status === "overdue").length > 0 && (
              <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
            )}
          </button>
        ))}
      </div>

      {/* ── CATALOG ── */}
      {activeTab === "catalog" && (
        <div className="space-y-4">
          {/* Advanced Search */}
          <div className="rounded-2xl border border-border bg-card p-4 space-y-3">
            <div className="relative">
              <Search className="absolute start-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input type="text" placeholder={t("بحث بالعنوان، المؤلف، الكلمات المفتاحية، الناشر...", "Search by title, author, keywords, publisher...")} value={search} onChange={e => setSearch(e.target.value)} className="form-input ps-9 py-2.5 text-sm" />
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <select value={filterField} onChange={e => setFilterField(e.target.value)} className="form-input py-2 text-sm">
                <option value="all">{t("جميع المجالات", "All Fields")}</option>
                {fields.map(f => <option key={f} value={f}>{f}</option>)}
              </select>
              <select value={filterYear} onChange={e => setFilterYear(e.target.value)} className="form-input py-2 text-sm">
                <option value="all">{t("جميع السنوات", "All Years")}</option>
                {years.map(y => <option key={y} value={y}>{y}</option>)}
              </select>
              <select value={filterLang} onChange={e => setFilterLang(e.target.value)} className="form-input py-2 text-sm">
                <option value="all">{t("جميع اللغات", "All Languages")}</option>
                <option value="ar">{t("عربي", "Arabic")}</option>
                <option value="en">{t("إنجليزي", "English")}</option>
              </select>
              <div className="text-xs text-muted-foreground self-center text-center">
                {filtered.length} {t("نتيجة", "results")}
              </div>
            </div>
          </div>

          <div className="space-y-3">
            {filtered.map(item => {
              const type = TYPE_CONFIG[item.type];
              const TypeIcon = type.icon;
              const activeLend = lending.find(l => l.itemId === item.id && l.status === "active");
              return (
                <div key={item.id} className="rounded-2xl border border-border bg-card p-4 hover:shadow-md transition-all group">
                  <div className="flex items-start gap-4">
                    {item.thumbnail ? (
                      <img src={item.thumbnail} alt="" className="w-14 h-20 object-cover rounded-xl shrink-0" />
                    ) : (
                      <div className="w-14 h-20 rounded-xl bg-muted flex items-center justify-center shrink-0">
                        <TypeIcon className="w-7 h-7 text-muted-foreground" />
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start gap-2 mb-1">
                        <h3 className="font-semibold text-foreground text-sm flex-1 leading-snug cursor-pointer hover:text-primary" onClick={() => { incrementView(item.id); setViewItem(item); }}>{language === "ar" ? item.titleAr : item.titleEn}</h3>
                        <span className={`badge ${type.color} text-[10px] shrink-0`}>{t(type.ar, type.en)}</span>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1.5">
                        <User className="w-3 h-3" /><span>{item.author}</span>
                        <Calendar className="w-3 h-3 ms-1" /><span>{item.year}</span>
                        {item.publisher && <><span className="text-muted-foreground/50">•</span><span>{item.publisher}</span></>}
                      </div>
                      {item.abstract && <p className="text-xs text-muted-foreground line-clamp-2 mb-2 leading-relaxed">{item.abstract}</p>}
                      <div className="flex flex-wrap gap-1.5 mb-2">
                        <span className="badge bg-muted text-muted-foreground text-[10px]">{item.field}</span>
                        <span className="badge bg-muted text-muted-foreground text-[10px]">{t(item.language === "ar" ? "عربي" : "إنجليزي", item.language === "ar" ? "Arabic" : "English")}</span>
                        {item.fileSize && <span className="badge bg-muted text-muted-foreground text-[10px]">{item.fileSize}</span>}
                        {item.doi && <span className="badge bg-blue-100/50 text-blue-600 dark:bg-blue-900/20 text-[10px]">DOI</span>}
                        <span className={`badge text-[10px] ${item.access === "public" ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400" : "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400"}`}>{t(item.access === "public" ? "عام" : "للأعضاء", item.access === "public" ? "Public" : "Members")}</span>
                        {activeLend && <span className="badge bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 text-[10px]">{t("معار", "Lent")}</span>}
                      </div>
                      <div className="flex items-center gap-4 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1"><Eye className="w-3 h-3" />{item.views.toLocaleString()}</span>
                        <span className="flex items-center gap-1"><Download className="w-3 h-3" />{item.downloads.toLocaleString()}</span>
                        {item.rating && <span className="flex items-center gap-1 text-amber-500"><Star className="w-3 h-3 fill-amber-500" />{item.rating}</span>}
                      </div>
                    </div>
                    <div className="flex flex-col gap-1.5 shrink-0">
                      <button onClick={() => { incrementView(item.id); setViewItem(item); }} className="btn-outline py-1.5 px-2.5 text-xs gap-1 flex items-center"><Eye className="w-3 h-3" />{t("معاينة", "Preview")}</button>
                      <button onClick={() => incrementDownload(item.id)} className="btn-primary py-1.5 px-2.5 text-xs gap-1 flex items-center"><Download className="w-3 h-3" />{t("تحميل", "Download")}</button>
                      <button onClick={() => { setLendItem(item); setShowLendForm(true); }} className="btn-outline py-1.5 px-2.5 text-xs gap-1 flex items-center"><RotateCcw className="w-3 h-3" />{t("إعارة", "Lend")}</button>
                      <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onClick={() => openEdit(item)} className="flex-1 p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-primary"><Edit className="w-3 h-3 mx-auto" /></button>
                        <button onClick={() => handleDelete(item.id)} className="flex-1 p-1.5 rounded-lg hover:bg-red-500/10 text-muted-foreground hover:text-red-500"><Trash2 className="w-3 h-3 mx-auto" /></button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
            {filtered.length === 0 && (
              <div className="text-center py-16 text-muted-foreground">
                <Library className="w-16 h-16 mx-auto mb-4 opacity-20" />
                <p className="text-sm">{t("لا توجد نتائج مطابقة", "No matching results")}</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── LENDING ── */}
      {activeTab === "lending" && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-border bg-card overflow-hidden">
            <table className="data-table">
              <thead>
                <tr>
                  <th>{t("المصدر", "Resource")}</th>
                  <th>{t("المستعير", "Borrower")}</th>
                  <th>{t("تاريخ الإعارة", "Borrow Date")}</th>
                  <th>{t("الاستحقاق", "Due Date")}</th>
                  <th>{t("الحالة", "Status")}</th>
                  <th>{t("إجراء", "Action")}</th>
                </tr>
              </thead>
              <tbody>
                {lending.map(record => {
                  const isOverdue = !record.returnDate && new Date(record.dueDate) < new Date();
                  const status = record.returnDate ? "returned" : isOverdue ? "overdue" : "active";
                  return (
                    <tr key={record.id}>
                      <td><p className="text-sm font-semibold text-foreground truncate max-w-48">{record.itemTitle}</p></td>
                      <td><p className="text-sm text-foreground">{record.borrowerName}</p><p className="text-xs text-muted-foreground">{record.borrowerEmail}</p></td>
                      <td><span className="text-sm text-foreground">{new Date(record.borrowDate).toLocaleDateString(language === "ar" ? "ar-BH" : "en-BH")}</span></td>
                      <td><span className={`text-sm font-medium ${isOverdue && !record.returnDate ? "text-red-500" : "text-foreground"}`}>{new Date(record.dueDate).toLocaleDateString(language === "ar" ? "ar-BH" : "en-BH")}</span></td>
                      <td><span className={`badge text-xs ${status === "returned" ? "status-active" : status === "overdue" ? "status-inactive" : "status-review"}`}>{status === "returned" ? t("مُرجع", "Returned") : status === "overdue" ? t("متأخر ⚠️", "Overdue ⚠️") : t("نشط", "Active")}</span></td>
                      <td>{status !== "returned" && (<button onClick={() => handleReturn(record.id)} className="btn-outline text-xs py-1.5 px-3 gap-1"><RotateCcw className="w-3 h-3" />{t("استلام", "Return")}</button>)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {lending.length === 0 && <div className="py-10 text-center text-muted-foreground text-sm">{t("لا توجد سجلات إعارة", "No lending records")}</div>}
          </div>
        </div>
      )}

      {/* ── STATS ── */}
      {activeTab === "stats" && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { icon: Library, label: t("إجمالي المصادر", "Total Resources"), value: totalStats.total, color: "text-blue-600" },
              { icon: Download, label: t("إجمالي التحميلات", "Total Downloads"), value: totalStats.downloads.toLocaleString(), color: "text-emerald-600" },
              { icon: Eye, label: t("إجمالي المشاهدات", "Total Views"), value: totalStats.views.toLocaleString(), color: "text-purple-600" },
              { icon: RotateCcw, label: t("إعارات نشطة", "Active Loans"), value: lending.filter(l => l.status === "active").length, color: "text-amber-600" },
            ].map(s => (
              <div key={s.label} className="stat-card text-center">
                <s.icon className={`w-7 h-7 mx-auto mb-2 ${s.color}`} />
                <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
                <p className="text-xs text-muted-foreground">{s.label}</p>
              </div>
            ))}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="rounded-2xl border border-border bg-card p-5">
              <h3 className="font-semibold text-foreground mb-4">{t("توزيع المصادر حسب النوع", "Resources by Type")}</h3>
              <ResponsiveContainer width="100%" height={180}>
                <BarChart data={statsData} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="type" tick={{ fontSize: 10 }} />
                  <YAxis tick={{ fontSize: 10 }} />
                  <Tooltip contentStyle={{ fontSize: "11px", borderRadius: "10px" }} />
                  <Bar dataKey="count" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="rounded-2xl border border-border bg-card p-5">
              <h3 className="font-semibold text-foreground mb-4">{t("الأكثر تحميلاً", "Most Downloaded")}</h3>
              <div className="space-y-3">
                {totalStats.topDownloaded.map((item, i) => (
                  <div key={item.id} className="flex items-center gap-3">
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${i < 3 ? "bg-primary text-white" : "bg-muted text-muted-foreground"}`}>{i + 1}</div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-foreground truncate">{language === "ar" ? item.titleAr : item.titleEn}</p>
                      <div className="w-full bg-muted rounded-full h-1.5 mt-1">
                        <div className="h-1.5 rounded-full bg-primary transition-all" style={{ width: `${Math.round((item.downloads / (totalStats.topDownloaded[0]?.downloads || 1)) * 100)}%` }} />
                      </div>
                    </div>
                    <span className="text-xs font-bold text-primary shrink-0">{item.downloads}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Preview Modal */}
      {viewItem && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-card rounded-2xl border border-border p-6 w-full max-w-lg shadow-2xl my-4 animate-slide-in">
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-bold text-foreground text-lg">{t("معاينة المصدر", "Resource Preview")}</h3>
              <button onClick={() => setViewItem(null)}><X className="w-4 h-4 text-muted-foreground" /></button>
            </div>
            <div className="flex gap-4 mb-4">
              {viewItem.thumbnail && <img src={viewItem.thumbnail} alt="" className="w-20 h-28 object-cover rounded-xl shrink-0" />}
              <div>
                <h4 className="font-bold text-foreground">{language === "ar" ? viewItem.titleAr : viewItem.titleEn}</h4>
                <p className="text-sm text-primary font-medium">{viewItem.author} • {viewItem.year}</p>
                {viewItem.publisher && <p className="text-xs text-muted-foreground">{viewItem.publisher}</p>}
                <div className="flex gap-2 mt-2 flex-wrap">
                  <span className={`badge text-xs ${TYPE_CONFIG[viewItem.type]?.color}`}>{t(TYPE_CONFIG[viewItem.type]?.ar, TYPE_CONFIG[viewItem.type]?.en)}</span>
                  {viewItem.doi && <span className="badge bg-blue-100/50 text-blue-600 text-[10px]">DOI: {viewItem.doi}</span>}
                </div>
              </div>
            </div>
            {viewItem.abstract && <div className="mb-4"><p className="text-xs font-semibold text-muted-foreground mb-1">{t("الملخص", "Abstract")}</p><p className="text-sm text-foreground leading-relaxed">{viewItem.abstract}</p></div>}
            {viewItem.keywords && <div className="mb-4"><p className="text-xs font-semibold text-muted-foreground mb-1">{t("الكلمات المفتاحية", "Keywords")}</p><div className="flex flex-wrap gap-1">{viewItem.keywords.split(",").map(k => <span key={k} className="badge bg-muted text-muted-foreground text-xs">{k.trim()}</span>)}</div></div>}
            <div className="grid grid-cols-3 gap-3 text-center mb-4">
              <div className="rounded-xl bg-muted/30 p-2"><p className="font-bold text-primary">{viewItem.downloads}</p><p className="text-[10px] text-muted-foreground">{t("تحميل", "Downloads")}</p></div>
              <div className="rounded-xl bg-muted/30 p-2"><p className="font-bold text-primary">{viewItem.views}</p><p className="text-[10px] text-muted-foreground">{t("مشاهدة", "Views")}</p></div>
              {viewItem.rating && <div className="rounded-xl bg-muted/30 p-2"><p className="font-bold text-amber-500">{viewItem.rating}⭐</p><p className="text-[10px] text-muted-foreground">{t("تقييم", "Rating")}</p></div>}
            </div>
            <div className="flex gap-3">
              {viewItem.fileUrl ? (
                <button onClick={() => incrementDownload(viewItem.id)} className="btn-primary flex-1 gap-2"><Download className="w-4 h-4" />{t("تحميل الملف", "Download File")}</button>
              ) : (
                <button disabled className="btn-outline flex-1 opacity-50">{t("لا يوجد ملف", "No File Available")}</button>
              )}
              <button onClick={() => setViewItem(null)} className="btn-outline">{t("إغلاق", "Close")}</button>
            </div>
          </div>
        </div>
      )}

      {/* Lending Modal */}
      {showLendForm && lendItem && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-card rounded-2xl border border-border p-6 w-full max-w-sm shadow-2xl animate-slide-in">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-foreground">{t("إعارة رقمية", "Digital Lending")}</h3>
              <button onClick={() => setShowLendForm(false)}><X className="w-4 h-4 text-muted-foreground" /></button>
            </div>
            <div className="p-3 rounded-xl bg-primary/10 border border-primary/20 mb-4">
              <p className="text-xs font-semibold text-primary">{language === "ar" ? lendItem.titleAr : lendItem.titleEn}</p>
            </div>
            <div className="space-y-3">
              <div><label className="block text-xs font-semibold mb-1 text-foreground">{t("اسم المستعير *", "Borrower Name *")}</label><input type="text" value={lendForm.borrowerName} onChange={e => setLendForm(f => ({ ...f, borrowerName: e.target.value }))} className="form-input text-sm" /></div>
              <div><label className="block text-xs font-semibold mb-1 text-foreground">{t("البريد الإلكتروني", "Email")}</label><input type="email" value={lendForm.borrowerEmail} onChange={e => setLendForm(f => ({ ...f, borrowerEmail: e.target.value }))} className="form-input text-sm" dir="ltr" /></div>
              <div><label className="block text-xs font-semibold mb-1 text-foreground">{t("تاريخ الاستحقاق *", "Due Date *")}</label><input type="date" value={lendForm.dueDate} onChange={e => setLendForm(f => ({ ...f, dueDate: e.target.value }))} className="form-input text-sm" /></div>
            </div>
            <div className="flex gap-3 mt-5">
              <button onClick={() => setShowLendForm(false)} className="btn-outline flex-1">{t("إلغاء", "Cancel")}</button>
              <button onClick={handleLend} className="btn-primary flex-1 gap-2"><Check className="w-4 h-4" />{t("تسجيل الإعارة", "Register Loan")}</button>
            </div>
          </div>
        </div>
      )}

      {/* Add/Edit Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-card rounded-2xl border border-border p-6 w-full max-w-lg shadow-2xl my-4 animate-slide-in">
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-bold text-foreground text-lg">{editItem ? t("تعديل المصدر", "Edit Resource") : t("إضافة مصدر جديد", "Add New Resource")}</h3>
              <button onClick={() => setShowForm(false)}><X className="w-4 h-4 text-muted-foreground" /></button>
            </div>
            <div className="space-y-3 max-h-[65vh] overflow-y-auto">
              <div className="flex gap-3">
                <div className="w-24 h-32 rounded-xl bg-muted overflow-hidden relative flex items-center justify-center shrink-0">
                  {form.thumbnail ? <img src={form.thumbnail} alt="" className="w-full h-full object-cover" /> : <BookOpen className="w-6 h-6 text-muted-foreground opacity-30" />}
                  <label className="absolute inset-0 flex items-end justify-center pb-1 bg-black/30 opacity-0 hover:opacity-100 transition-opacity cursor-pointer">
                    <span className="text-white text-[9px]">{t("غلاف", "Cover")}</span>
                    <input type="file" accept="image/*" className="hidden" onChange={handleCoverUpload} disabled={uploading} />
                  </label>
                </div>
                <div className="flex-1 flex flex-col gap-2">
                  <div className="p-3 rounded-xl border-2 border-dashed border-border hover:border-primary/50 transition-colors text-center">
                    <Upload className="w-5 h-5 mx-auto mb-1 text-muted-foreground" />
                    {form.fileUrl ? <p className="text-xs text-emerald-500">✅ {form.fileSize}</p> : (
                      <label className="btn-outline text-xs py-1.5 cursor-pointer">
                        {uploading ? t("رفع...", "Uploading...") : t("اختر ملف", "File")}
                        <input type="file" className="hidden" onChange={handleFileUpload} disabled={uploading} />
                      </label>
                    )}
                  </div>
                  <select value={form.type || "book"} onChange={e => setForm(f => ({ ...f, type: e.target.value as any }))} className="form-input text-sm">
                    {Object.entries(TYPE_CONFIG).map(([k, v]) => <option key={k} value={k}>{t(v.ar, v.en)}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="block text-xs font-semibold mb-1 text-foreground">{t("العنوان بالعربية *", "Arabic Title *")}</label><input dir="rtl" type="text" value={form.titleAr || ""} onChange={e => setForm(f => ({ ...f, titleAr: e.target.value }))} className="form-input text-sm" /></div>
                <div><label className="block text-xs font-semibold mb-1 text-foreground">{t("العنوان بالإنجليزية", "English Title")}</label><input dir="ltr" type="text" value={form.titleEn || ""} onChange={e => setForm(f => ({ ...f, titleEn: e.target.value }))} className="form-input text-sm" /></div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="block text-xs font-semibold mb-1 text-foreground">{t("المؤلف", "Author")}</label><input type="text" value={form.author || ""} onChange={e => setForm(f => ({ ...f, author: e.target.value }))} className="form-input text-sm" /></div>
                <div><label className="block text-xs font-semibold mb-1 text-foreground">{t("الناشر", "Publisher")}</label><input type="text" value={form.publisher || ""} onChange={e => setForm(f => ({ ...f, publisher: e.target.value }))} className="form-input text-sm" /></div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div><label className="block text-xs font-semibold mb-1 text-foreground">{t("السنة", "Year")}</label><input type="text" dir="ltr" value={form.year || ""} onChange={e => setForm(f => ({ ...f, year: e.target.value }))} className="form-input text-sm" /></div>
                <div><label className="block text-xs font-semibold mb-1 text-foreground">{t("المجال", "Field")}</label><input type="text" value={form.field || ""} onChange={e => setForm(f => ({ ...f, field: e.target.value }))} className="form-input text-sm" /></div>
                <div><label className="block text-xs font-semibold mb-1 text-foreground">{t("اللغة", "Language")}</label>
                  <select value={form.language || "ar"} onChange={e => setForm(f => ({ ...f, language: e.target.value as any }))} className="form-input text-sm">
                    <option value="ar">{t("عربي", "Arabic")}</option>
                    <option value="en">{t("إنجليزي", "English")}</option>
                  </select></div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="block text-xs font-semibold mb-1 text-foreground">DOI / ISBN</label><input dir="ltr" type="text" value={form.doi || ""} onChange={e => setForm(f => ({ ...f, doi: e.target.value }))} className="form-input text-sm" /></div>
                <div><label className="block text-xs font-semibold mb-1 text-foreground">{t("الوصول", "Access")}</label>
                  <select value={form.access || "members"} onChange={e => setForm(f => ({ ...f, access: e.target.value as any }))} className="form-input text-sm">
                    <option value="public">{t("عام", "Public")}</option>
                    <option value="members">{t("للأعضاء", "Members")}</option>
                    <option value="admin">{t("للإدارة", "Admin")}</option>
                  </select></div>
              </div>
              <div><label className="block text-xs font-semibold mb-1 text-foreground">{t("الكلمات المفتاحية", "Keywords")}</label><input type="text" value={form.keywords || ""} onChange={e => setForm(f => ({ ...f, keywords: e.target.value }))} className="form-input text-sm" placeholder={t("كلمة1، كلمة2...", "keyword1, keyword2...")} /></div>
              <div><label className="block text-xs font-semibold mb-1 text-foreground">{t("الملخص", "Abstract")}</label><textarea value={form.abstract || ""} onChange={e => setForm(f => ({ ...f, abstract: e.target.value }))} className="form-input resize-none h-20 text-sm" /></div>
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
