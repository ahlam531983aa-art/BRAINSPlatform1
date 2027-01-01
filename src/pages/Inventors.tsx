import { useState } from "react";
import {
  Search, Plus, Lightbulb, FileCheck, Shield, TrendingUp, ChevronRight,
  Edit, Trash2, X, Check, Eye, Upload, Image, DollarSign
} from "lucide-react";
import { useApp } from "@/contexts/AppContext";
import { INVENTION_STAGES } from "@/constants";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY
);

interface Inventor {
  id: string;
  name: string;
  nameEn: string;
  specialization: string;
  inventions: number;
  patents: number;
  fundedProjects: number;
  stage: string;
  status: "active" | "inactive";
  joinedAt: string;
  avatar?: string;
  email?: string;
  phone?: string;
  nationalId?: string;
  bio?: string;
}

interface Invention {
  id: string;
  title: string;
  titleEn: string;
  inventorId: string;
  inventorName: string;
  field: string;
  description: string;
  stage: string;
  submittedAt: string;
  updatedAt: string;
  status: "active" | "archived";
  hasPatent: boolean;
  patentNumber?: string;
  imageUrl?: string;
  fundingAmount?: number;
  investorInterest?: boolean;
}

const INITIAL_INVENTORS: Inventor[] = [
  { id: "i1", name: "م. خالد عبدالله المطيري", nameEn: "Eng. Khalid A. Al-Mutairi", specialization: "الهندسة الكهربائية", inventions: 7, patents: 3, fundedProjects: 2, stage: "patent", status: "active", joinedAt: "2021-06-01", avatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=80&h=80&fit=crop&crop=face", email: "khalid@brains.bh", phone: "+973 3344 5566" },
  { id: "i2", name: "م. سارة إبراهيم البلوشي", nameEn: "Eng. Sara I. Al-Balushi", specialization: "الهندسة الميكانيكية", inventions: 4, patents: 1, fundedProjects: 1, stage: "prototype", status: "active", joinedAt: "2022-04-15", avatar: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=80&h=80&fit=crop&crop=face", email: "sara@brains.bh", phone: "+973 3355 7788" },
  { id: "i3", name: "م. عمر ناصر الدوسري", nameEn: "Eng. Omar N. Al-Dosari", specialization: "تكنولوجيا المعلومات", inventions: 12, patents: 5, fundedProjects: 4, stage: "marketing", status: "active", joinedAt: "2020-09-10", avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=80&h=80&fit=crop&crop=face", email: "omar@brains.bh" },
];

const INITIAL_INVENTIONS: Invention[] = [
  { id: "inv1", title: "نظام ذكي لإدارة الطاقة الشمسية", titleEn: "Smart Solar Energy Management System", inventorId: "i1", inventorName: "م. خالد عبدالله المطيري", field: "الطاقة المتجددة", description: "نظام متكامل يستخدم الذكاء الاصطناعي لتحسين كفاءة الألواح الشمسية", stage: "patent", submittedAt: "2023-08-15", updatedAt: "2024-01-10", status: "active", hasPatent: true, patentNumber: "BH-2024-001", imageUrl: "https://images.unsplash.com/photo-1509391366360-2e959784a276?w=400&h=250&fit=crop", fundingAmount: 85000, investorInterest: true },
  { id: "inv2", title: "جهاز تحلية مياه نانوي محمول", titleEn: "Portable Nano Water Desalination Device", inventorId: "i2", inventorName: "م. سارة إبراهيم البلوشي", field: "تقنيات المياه", description: "جهاز صغير الحجم يستخدم تقنية النانو لتحلية مياه البحر", stage: "testing", submittedAt: "2023-11-20", updatedAt: "2024-02-05", status: "active", hasPatent: false, imageUrl: "https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=400&h=250&fit=crop" },
  { id: "inv3", title: "منصة ذكاء اصطناعي للتشخيص الطبي", titleEn: "AI Platform for Medical Diagnosis", inventorId: "i3", inventorName: "م. عمر ناصر الدوسري", field: "التكنولوجيا الطبية", description: "منصة تستخدم تعلم الآلة لتشخيص الأمراض من صور الأشعة", stage: "marketing", submittedAt: "2022-05-10", updatedAt: "2024-01-25", status: "active", hasPatent: true, patentNumber: "BH-2023-045", imageUrl: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=400&h=250&fit=crop", fundingAmount: 220000, investorInterest: true },
];

function getInventors(): Inventor[] {
  const stored = localStorage.getItem("brains_inventors");
  if (stored) return JSON.parse(stored);
  localStorage.setItem("brains_inventors", JSON.stringify(INITIAL_INVENTORS));
  return INITIAL_INVENTORS;
}
function saveInventors(d: Inventor[]) {
  localStorage.setItem("brains_inventors", JSON.stringify(d));
  window.dispatchEvent(new Event("brains_data_changed"));
}
function getInventions(): Invention[] {
  const stored = localStorage.getItem("brains_inventions");
  if (stored) return JSON.parse(stored);
  localStorage.setItem("brains_inventions", JSON.stringify(INITIAL_INVENTIONS));
  return INITIAL_INVENTIONS;
}
function saveInventions(d: Invention[]) {
  localStorage.setItem("brains_inventions", JSON.stringify(d));
  window.dispatchEvent(new Event("brains_data_changed"));
}

type Tab = "inventors" | "inventions";

const EMPTY_INVENTOR: Partial<Inventor> = { name: "", nameEn: "", specialization: "", email: "", phone: "", stage: "idea", status: "active", inventions: 0, patents: 0, fundedProjects: 0, bio: "" };
const EMPTY_INVENTION: Partial<Invention> = { title: "", titleEn: "", field: "", description: "", stage: "idea", status: "active", hasPatent: false, patentNumber: "", fundingAmount: 0, investorInterest: false };

export default function Inventors() {
  const { t, language } = useApp();
  const [activeTab, setActiveTab] = useState<Tab>("inventors");
  const [inventors, setInventors] = useState<Inventor[]>(getInventors);
  const [inventions, setInventions] = useState<Invention[]>(getInventions);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editItem, setEditItem] = useState<any>(null);
  const [viewItem, setViewItem] = useState<any>(null);
  const [form, setForm] = useState<any>(EMPTY_INVENTOR);
  const [uploading, setUploading] = useState(false);

  const stagesArray = Object.entries(INVENTION_STAGES);

  const filteredInventors = inventors.filter(i => {
    const name = language === "ar" ? i.name : i.nameEn;
    return name.toLowerCase().includes(search.toLowerCase()) || i.specialization.includes(search);
  });

  const filteredInventions = inventions.filter(i => {
    const title = language === "ar" ? i.title : i.titleEn;
    return title.toLowerCase().includes(search.toLowerCase()) || i.field.includes(search);
  });

  const openAdd = (type: "inventor" | "invention") => {
    setEditItem(null);
    setForm(type === "inventor" ? { ...EMPTY_INVENTOR, joinedAt: new Date().toISOString().split("T")[0] } : { ...EMPTY_INVENTION, submittedAt: new Date().toISOString().split("T")[0], updatedAt: new Date().toISOString().split("T")[0], inventorId: inventors[0]?.id || "", inventorName: inventors[0]?.name || "" });
    setShowForm(true);
  };

  const openEdit = (item: any) => {
    setEditItem(item);
    setForm({ ...item });
    setShowForm(true);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const ext = file.name.split(".").pop();
      const path = `inventors/${Date.now()}.${ext}`;
      const { error } = await supabase.storage.from("brains-files").upload(path, file);
      if (!error) {
        const { data } = supabase.storage.from("brains-files").getPublicUrl(path);
        setForm((f: any) => ({ ...f, avatar: data.publicUrl }));
      }
    } finally {
      setUploading(false);
    }
  };

  const handleInventionImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const ext = file.name.split(".").pop();
      const path = `inventions/${Date.now()}.${ext}`;
      const { error } = await supabase.storage.from("brains-files").upload(path, file);
      if (!error) {
        const { data } = supabase.storage.from("brains-files").getPublicUrl(path);
        setForm((f: any) => ({ ...f, imageUrl: data.publicUrl }));
      }
    } finally {
      setUploading(false);
    }
  };

  const handleSave = () => {
    if (activeTab === "inventors") {
      if (!form.name?.trim()) return;
      if (editItem) {
        const updated = inventors.map(i => i.id === editItem.id ? { ...i, ...form } : i);
        setInventors(updated); saveInventors(updated);
      } else {
        const newItem: Inventor = { id: `inv_${Date.now()}`, ...form, inventions: 0, patents: 0, fundedProjects: 0 };
        const updated = [newItem, ...inventors];
        setInventors(updated); saveInventors(updated);
      }
    } else {
      if (!form.title?.trim()) return;
      if (editItem) {
        const updated = inventions.map(i => i.id === editItem.id ? { ...i, ...form } : i);
        setInventions(updated); saveInventions(updated);
      } else {
        const newItem: Invention = { id: `invtn_${Date.now()}`, ...form, updatedAt: new Date().toISOString() };
        const updated = [newItem, ...inventions];
        setInventions(updated); saveInventions(updated);
      }
    }
    setShowForm(false);
  };

  const handleDelete = (id: string) => {
    if (!confirm(t("هل تريد الحذف؟", "Confirm delete?"))) return;
    if (activeTab === "inventors") {
      const updated = inventors.filter(i => i.id !== id);
      setInventors(updated); saveInventors(updated);
    } else {
      const updated = inventions.filter(i => i.id !== id);
      setInventions(updated); saveInventions(updated);
    }
  };

  return (
    <div className="space-y-6 animate-slide-in">
      <div className="page-header flex flex-col sm:flex-row sm:items-center gap-4">
        <div>
          <h1 className="section-title flex items-center gap-2">
            <Lightbulb className="w-6 h-6 text-primary" />
            {t("مركز المخترعين والابتكار", "Inventors & Innovation Center")}
          </h1>
          <p className="section-subtitle">{t("إدارة المخترعين والاختراعات وبراءات الاختراع مع CRUD كامل", "Full CRUD management for inventors, inventions and patents")}</p>
        </div>
        <button onClick={() => openAdd(activeTab === "inventors" ? "inventor" : "invention")}
                className="btn-primary gap-2 text-sm py-2 sm:ms-auto">
          <Plus className="w-4 h-4" />
          {activeTab === "inventors" ? t("مخترع جديد", "New Inventor") : t("اختراع جديد", "New Invention")}
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { icon: Lightbulb, label: t("المخترعون", "Inventors"), value: inventors.length, color: "text-amber-500", bg: "bg-amber-500/10" },
          { icon: TrendingUp, label: t("الاختراعات", "Inventions"), value: inventions.length, color: "text-blue-500", bg: "bg-blue-500/10" },
          { icon: Shield, label: t("براءات الاختراع", "Patents"), value: inventions.filter(i => i.hasPatent).length, color: "text-emerald-500", bg: "bg-emerald-500/10" },
          { icon: DollarSign, label: t("مشاريع ممولة", "Funded"), value: inventors.reduce((s, i) => s + i.fundedProjects, 0), color: "text-purple-500", bg: "bg-purple-500/10" },
        ].map(s => (
          <div key={s.label} className="stat-card">
            <div className={`w-11 h-11 rounded-xl ${s.bg} flex items-center justify-center mb-3`}>
              <s.icon className={`w-5 h-5 ${s.color}`} />
            </div>
            <p className="text-2xl font-bold text-foreground">{s.value}</p>
            <p className="text-xs text-muted-foreground">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Innovation Pipeline */}
      <div className="rounded-2xl border border-border bg-card p-5">
        <h3 className="font-semibold text-foreground mb-4">{t("خط سير الابتكار", "Innovation Pipeline")}</h3>
        <div className="flex items-center gap-0 overflow-x-auto pb-2">
          {stagesArray.map(([key, stage], i) => {
            const count = inventions.filter(inv => inv.stage === key).length;
            return (
              <div key={key} className="flex items-center">
                <div className={`flex flex-col items-center text-center min-w-[80px] p-2 rounded-xl ${count > 0 ? "bg-primary/10" : "hover:bg-muted/50"}`}>
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold mb-1 ${count > 0 ? "bg-primary text-white" : "bg-muted text-muted-foreground"}`}>
                    {count > 0 ? count : stage.step}
                  </div>
                  <p className="text-[10px] text-muted-foreground leading-tight">{t(stage.ar, stage.en)}</p>
                </div>
                {i < stagesArray.length - 1 && (
                  <ChevronRight className={`w-4 h-4 shrink-0 mx-0.5 ${language === "ar" ? "rotate-180" : ""} text-muted-foreground/40`} />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        <div className="flex gap-1 p-1 bg-muted rounded-xl w-fit">
          <button onClick={() => setActiveTab("inventors")}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${activeTab === "inventors" ? "bg-card shadow text-foreground" : "text-muted-foreground hover:text-foreground"}`}>
            {t("المخترعون", "Inventors")} ({inventors.length})
          </button>
          <button onClick={() => setActiveTab("inventions")}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${activeTab === "inventions" ? "bg-card shadow text-foreground" : "text-muted-foreground hover:text-foreground"}`}>
            {t("الاختراعات", "Inventions")} ({inventions.length})
          </button>
        </div>
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute start-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input type="text" placeholder={t("بحث...", "Search...")} value={search} onChange={e => setSearch(e.target.value)} className="form-input ps-9 py-2 text-sm" />
        </div>
      </div>

      {/* Inventors Grid */}
      {activeTab === "inventors" && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredInventors.map(inventor => (
            <div key={inventor.id} className="rounded-2xl border border-border bg-card p-5 card-hover group">
              <div className="flex items-center gap-3 mb-4">
                {inventor.avatar ? (
                  <img src={inventor.avatar} alt="" className="w-14 h-14 rounded-2xl object-cover ring-2 ring-primary/20 shrink-0" />
                ) : (
                  <div className="w-14 h-14 rounded-2xl gradient-primary flex items-center justify-center text-white text-lg font-bold shrink-0">
                    {inventor.name.charAt(0)}
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-foreground text-sm truncate">{language === "ar" ? inventor.name : inventor.nameEn}</h3>
                  <p className="text-xs text-muted-foreground truncate">{inventor.specialization}</p>
                  <span className={`badge text-[10px] mt-1 ${inventor.status === "active" ? "status-active" : "status-inactive"}`}>
                    {t(inventor.status === "active" ? "نشط" : "غير نشط", inventor.status === "active" ? "Active" : "Inactive")}
                  </span>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2 text-center mb-4">
                {[
                  { val: inventor.inventions, ar: "اختراع", en: "Inventions" },
                  { val: inventor.patents, ar: "براءة", en: "Patents" },
                  { val: inventor.fundedProjects, ar: "ممول", en: "Funded" },
                ].map(item => (
                  <div key={item.en} className="bg-muted/50 rounded-xl p-2">
                    <p className="font-bold text-foreground text-sm">{item.val}</p>
                    <p className="text-[10px] text-muted-foreground">{t(item.ar, item.en)}</p>
                  </div>
                ))}
              </div>
              <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button onClick={() => setViewItem(inventor)} className="btn-outline flex-1 text-xs py-1.5">
                  <Eye className="w-3 h-3 me-1" />{t("عرض", "View")}
                </button>
                <button onClick={() => openEdit(inventor)} className="btn-outline flex-1 text-xs py-1.5">
                  <Edit className="w-3 h-3 me-1" />{t("تعديل", "Edit")}
                </button>
                <button onClick={() => handleDelete(inventor.id)} className="p-1.5 rounded-xl border border-border hover:bg-red-500/10 hover:text-red-500 text-muted-foreground">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
          {filteredInventors.length === 0 && (
            <div className="col-span-3 text-center py-16 text-muted-foreground">
              <Lightbulb className="w-12 h-12 mx-auto mb-3 opacity-20" />
              <p>{t("لا توجد نتائج", "No results")}</p>
            </div>
          )}
        </div>
      )}

      {/* Inventions List */}
      {activeTab === "inventions" && (
        <div className="space-y-3">
          {filteredInventions.map(inv => {
            const stageInfo = INVENTION_STAGES[inv.stage as keyof typeof INVENTION_STAGES];
            const stageNum = stageInfo?.step || 1;
            return (
              <div key={inv.id} className="rounded-2xl border border-border bg-card overflow-hidden hover:shadow-md transition-all group">
                <div className="flex flex-col sm:flex-row gap-0">
                  {inv.imageUrl && (
                    <div className="sm:w-36 h-32 sm:h-auto shrink-0">
                      <img src={inv.imageUrl} alt="" className="w-full h-full object-cover" />
                    </div>
                  )}
                  <div className="flex-1 p-4">
                    <div className="flex flex-col sm:flex-row sm:items-start gap-3">
                      <div className="flex-1">
                        <h3 className="font-semibold text-foreground text-sm mb-1">{language === "ar" ? inv.title : inv.titleEn}</h3>
                        <p className="text-xs text-muted-foreground mb-1">{inv.inventorName} | {inv.field}</p>
                        <p className="text-xs text-muted-foreground/80 line-clamp-2">{inv.description}</p>
                        <div className="flex flex-wrap gap-2 mt-2">
                          {inv.hasPatent && (
                            <div className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400 text-xs">
                              <FileCheck className="w-3.5 h-3.5" />
                              <span>{inv.patentNumber}</span>
                            </div>
                          )}
                          {inv.investorInterest && (
                            <span className="badge bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 text-[10px]">
                              💰 {t("مهتم بالاستثمار", "Investor Interest")}
                            </span>
                          )}
                          {inv.fundingAmount && inv.fundingAmount > 0 && (
                            <span className="badge bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 text-[10px]">
                              {inv.fundingAmount.toLocaleString()} {t("د.ب", "BHD")}
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-2 shrink-0">
                        <div className="flex items-center gap-1.5">
                          <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center text-primary text-xs font-bold">
                            {stageNum}
                          </div>
                          <span className="text-xs text-muted-foreground">{t(stageInfo?.ar || "", stageInfo?.en || "")}</span>
                        </div>
                        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button onClick={() => openEdit(inv)} className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-primary">
                            <Edit className="w-3.5 h-3.5" />
                          </button>
                          <button onClick={() => handleDelete(inv.id)} className="p-1.5 rounded-lg hover:bg-red-500/10 text-muted-foreground hover:text-red-500">
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                    <div className="mt-3 pt-2 border-t border-border/50">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs text-muted-foreground">{t("المرحلة", "Stage")}</span>
                        <span className="text-xs font-medium">{stageNum}/10</span>
                      </div>
                      <div className="w-full bg-muted rounded-full h-1.5">
                        <div className="h-1.5 rounded-full" style={{ width: `${(stageNum / 10) * 100}%`, background: "linear-gradient(90deg, #F59E0B, #EF4444)" }} />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
          {filteredInventions.length === 0 && (
            <div className="text-center py-16 text-muted-foreground">
              <Lightbulb className="w-12 h-12 mx-auto mb-3 opacity-20" />
              <p>{t("لا توجد نتائج", "No results")}</p>
            </div>
          )}
        </div>
      )}

      {/* View Modal */}
      {viewItem && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-card rounded-2xl border border-border p-6 w-full max-w-md shadow-2xl animate-slide-in">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-foreground">{t("ملف المخترع", "Inventor Profile")}</h3>
              <button onClick={() => setViewItem(null)}><X className="w-4 h-4 text-muted-foreground" /></button>
            </div>
            <div className="flex items-center gap-4 mb-4 pb-4 border-b border-border">
              {viewItem.avatar ? (
                <img src={viewItem.avatar} alt="" className="w-16 h-16 rounded-2xl object-cover" />
              ) : (
                <div className="w-16 h-16 rounded-2xl gradient-primary flex items-center justify-center text-white text-xl font-bold">{viewItem.name?.charAt(0)}</div>
              )}
              <div>
                <p className="font-bold text-foreground">{viewItem.name}</p>
                <p className="text-sm text-muted-foreground">{viewItem.nameEn}</p>
                <p className="text-xs text-primary">{viewItem.specialization}</p>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3 text-center mb-4">
              <div className="bg-muted/50 rounded-xl p-3"><p className="font-bold text-foreground">{viewItem.inventions}</p><p className="text-xs text-muted-foreground">{t("اختراع", "Inventions")}</p></div>
              <div className="bg-muted/50 rounded-xl p-3"><p className="font-bold text-foreground">{viewItem.patents}</p><p className="text-xs text-muted-foreground">{t("براءة", "Patents")}</p></div>
              <div className="bg-muted/50 rounded-xl p-3"><p className="font-bold text-foreground">{viewItem.fundedProjects}</p><p className="text-xs text-muted-foreground">{t("ممول", "Funded")}</p></div>
            </div>
            {viewItem.email && <p className="text-sm text-muted-foreground mb-1">📧 {viewItem.email}</p>}
            {viewItem.phone && <p className="text-sm text-muted-foreground mb-1">📱 {viewItem.phone}</p>}
            {viewItem.bio && <p className="text-sm text-muted-foreground mt-2">{viewItem.bio}</p>}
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
              <h3 className="font-bold text-foreground text-lg">
                {editItem ? t("تعديل", "Edit") : t("إضافة جديد", "Add New")}
                {" - "}
                {activeTab === "inventors" ? t("مخترع", "Inventor") : t("اختراع", "Invention")}
              </h3>
              <button onClick={() => setShowForm(false)}><X className="w-4 h-4 text-muted-foreground" /></button>
            </div>

            <div className="space-y-3 max-h-[65vh] overflow-y-auto">
              {activeTab === "inventors" ? (
                <>
                  {/* Image Upload */}
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center overflow-hidden shrink-0">
                      {form.avatar ? <img src={form.avatar} alt="" className="w-full h-full object-cover" /> : <Image className="w-6 h-6 text-muted-foreground" />}
                    </div>
                    <label className="btn-outline text-sm py-2 cursor-pointer gap-2 flex items-center">
                      <Upload className="w-4 h-4" />
                      {uploading ? t("جاري الرفع...", "Uploading...") : t("رفع صورة", "Upload Photo")}
                      <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} disabled={uploading} />
                    </label>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div><label className="block text-xs font-semibold text-foreground mb-1">{t("الاسم بالعربية", "Arabic Name")} *</label>
                      <input dir="rtl" type="text" value={form.name || ""} onChange={e => setForm((f: any) => ({ ...f, name: e.target.value }))} className="form-input text-sm" /></div>
                    <div><label className="block text-xs font-semibold text-foreground mb-1">{t("الاسم بالإنجليزية", "English Name")}</label>
                      <input dir="ltr" type="text" value={form.nameEn || ""} onChange={e => setForm((f: any) => ({ ...f, nameEn: e.target.value }))} className="form-input text-sm" /></div>
                  </div>
                  <div><label className="block text-xs font-semibold text-foreground mb-1">{t("التخصص", "Specialization")}</label>
                    <input type="text" value={form.specialization || ""} onChange={e => setForm((f: any) => ({ ...f, specialization: e.target.value }))} className="form-input text-sm" /></div>
                  <div className="grid grid-cols-2 gap-3">
                    <div><label className="block text-xs font-semibold text-foreground mb-1">{t("البريد الإلكتروني", "Email")}</label>
                      <input type="email" dir="ltr" value={form.email || ""} onChange={e => setForm((f: any) => ({ ...f, email: e.target.value }))} className="form-input text-sm" /></div>
                    <div><label className="block text-xs font-semibold text-foreground mb-1">{t("الهاتف", "Phone")}</label>
                      <input type="tel" dir="ltr" value={form.phone || ""} onChange={e => setForm((f: any) => ({ ...f, phone: e.target.value }))} className="form-input text-sm" /></div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div><label className="block text-xs font-semibold text-foreground mb-1">{t("المرحلة الحالية", "Current Stage")}</label>
                      <select value={form.stage || "idea"} onChange={e => setForm((f: any) => ({ ...f, stage: e.target.value }))} className="form-input text-sm">
                        {stagesArray.map(([k, v]) => <option key={k} value={k}>{t(v.ar, v.en)}</option>)}
                      </select></div>
                    <div><label className="block text-xs font-semibold text-foreground mb-1">{t("الحالة", "Status")}</label>
                      <select value={form.status || "active"} onChange={e => setForm((f: any) => ({ ...f, status: e.target.value }))} className="form-input text-sm">
                        <option value="active">{t("نشط", "Active")}</option>
                        <option value="inactive">{t("غير نشط", "Inactive")}</option>
                      </select></div>
                  </div>
                  <div><label className="block text-xs font-semibold text-foreground mb-1">{t("السيرة الذاتية", "Bio")}</label>
                    <textarea value={form.bio || ""} onChange={e => setForm((f: any) => ({ ...f, bio: e.target.value }))} className="form-input resize-none h-20 text-sm" /></div>
                </>
              ) : (
                <>
                  {/* Invention Image */}
                  <div className="h-36 rounded-xl bg-muted overflow-hidden relative flex items-center justify-center">
                    {form.imageUrl ? <img src={form.imageUrl} alt="" className="w-full h-full object-cover" /> : <Image className="w-8 h-8 text-muted-foreground" />}
                    <label className="absolute bottom-2 end-2 btn-primary text-xs py-1.5 cursor-pointer gap-1.5 flex items-center">
                      <Upload className="w-3.5 h-3.5" />
                      {uploading ? t("جاري...", "Uploading...") : t("رفع صورة", "Upload")}
                      <input type="file" accept="image/*" className="hidden" onChange={handleInventionImageUpload} disabled={uploading} />
                    </label>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div><label className="block text-xs font-semibold text-foreground mb-1">{t("العنوان بالعربية", "Arabic Title")} *</label>
                      <input dir="rtl" type="text" value={form.title || ""} onChange={e => setForm((f: any) => ({ ...f, title: e.target.value }))} className="form-input text-sm" /></div>
                    <div><label className="block text-xs font-semibold text-foreground mb-1">{t("العنوان بالإنجليزية", "English Title")}</label>
                      <input dir="ltr" type="text" value={form.titleEn || ""} onChange={e => setForm((f: any) => ({ ...f, titleEn: e.target.value }))} className="form-input text-sm" /></div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div><label className="block text-xs font-semibold text-foreground mb-1">{t("المجال", "Field")}</label>
                      <input type="text" value={form.field || ""} onChange={e => setForm((f: any) => ({ ...f, field: e.target.value }))} className="form-input text-sm" /></div>
                    <div><label className="block text-xs font-semibold text-foreground mb-1">{t("المخترع", "Inventor")}</label>
                      <select value={form.inventorId || ""} onChange={e => { const inv = inventors.find(i => i.id === e.target.value); setForm((f: any) => ({ ...f, inventorId: e.target.value, inventorName: inv?.name || "" })); }} className="form-input text-sm">
                        {inventors.map(i => <option key={i.id} value={i.id}>{i.name}</option>)}
                      </select></div>
                  </div>
                  <div><label className="block text-xs font-semibold text-foreground mb-1">{t("الوصف", "Description")}</label>
                    <textarea value={form.description || ""} onChange={e => setForm((f: any) => ({ ...f, description: e.target.value }))} className="form-input resize-none h-20 text-sm" /></div>
                  <div className="grid grid-cols-2 gap-3">
                    <div><label className="block text-xs font-semibold text-foreground mb-1">{t("المرحلة", "Stage")}</label>
                      <select value={form.stage || "idea"} onChange={e => setForm((f: any) => ({ ...f, stage: e.target.value }))} className="form-input text-sm">
                        {stagesArray.map(([k, v]) => <option key={k} value={k}>{t(v.ar, v.en)}</option>)}
                      </select></div>
                    <div><label className="block text-xs font-semibold text-foreground mb-1">{t("التمويل (د.ب)", "Funding (BHD)")}</label>
                      <input type="number" value={form.fundingAmount || 0} onChange={e => setForm((f: any) => ({ ...f, fundingAmount: Number(e.target.value) }))} className="form-input text-sm" /></div>
                  </div>
                  <div className="flex items-center gap-4">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" checked={form.hasPatent || false} onChange={e => setForm((f: any) => ({ ...f, hasPatent: e.target.checked }))} className="w-4 h-4 accent-primary" />
                      <span className="text-sm text-foreground">{t("يمتلك براءة اختراع", "Has Patent")}</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" checked={form.investorInterest || false} onChange={e => setForm((f: any) => ({ ...f, investorInterest: e.target.checked }))} className="w-4 h-4 accent-primary" />
                      <span className="text-sm text-foreground">{t("مهتم بالمستثمرين", "Investor Interest")}</span>
                    </label>
                  </div>
                  {form.hasPatent && (
                    <div><label className="block text-xs font-semibold text-foreground mb-1">{t("رقم البراءة", "Patent Number")}</label>
                      <input dir="ltr" type="text" value={form.patentNumber || ""} onChange={e => setForm((f: any) => ({ ...f, patentNumber: e.target.value }))} className="form-input text-sm" placeholder="BH-2025-001" /></div>
                  )}
                </>
              )}
            </div>

            <div className="flex gap-3 mt-5">
              <button onClick={() => setShowForm(false)} className="btn-outline flex-1">{t("إلغاء", "Cancel")}</button>
              <button onClick={handleSave} disabled={uploading} className="btn-primary flex-1 gap-2">
                <Check className="w-4 h-4" />{editItem ? t("تحديث", "Update") : t("إضافة", "Add")}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
