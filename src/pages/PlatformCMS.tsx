import { useState } from "react";
import {
  Layers, Type, Image, Globe, Settings, Eye, EyeOff, GripVertical,
  Plus, Trash2, Edit, Check, X, Save, Upload, RefreshCw, Lock, Unlock,
  ChevronUp, ChevronDown, Palette, AlignLeft, ToggleLeft, ToggleRight,
  BarChart2 as BarChart2Icon
} from "lucide-react";
import { useApp } from "@/contexts/AppContext";
import { createClient } from "@supabase/supabase-js";
import brainsLogo from "@/assets/brains-logo.jpeg";

const supabase = createClient(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_ANON_KEY);

// ─── Types ────────────────────────────────────────────────
interface CMSText {
  id: string;
  key: string;
  ar: string;
  en: string;
  location: string;
  editable: boolean;
}

interface CMSSection {
  id: string;
  nameAr: string;
  nameEn: string;
  path: string;
  icon: string;
  visible: boolean;
  locked: boolean;
  order: number;
  badge?: string;
}

interface PlatformSettings {
  nameAr: string;
  nameEn: string;
  taglineAr: string;
  taglineEn: string;
  logoUrl: string;
  primaryColor: string;
  secondaryColor: string;
  footerTextAr: string;
  footerTextEn: string;
  welcomeMessageAr: string;
  welcomeMessageEn: string;
  enableRegistration: boolean;
  maintenanceMode: boolean;
  language: string;
}

const CMS_STORAGE = "brains_cms_config";

const DEFAULT_SECTIONS: CMSSection[] = [
  { id: "s_dashboard", nameAr: "لوحة التحكم", nameEn: "Dashboard", path: "/dashboard", icon: "📊", visible: true, locked: true, order: 1 },
  { id: "s_members", nameAr: "العضويات", nameEn: "Memberships", path: "/members", icon: "👥", visible: true, locked: false, order: 2 },
  { id: "s_card", nameAr: "بطاقة العضوية", nameEn: "Membership Card", path: "/membership-card", icon: "💳", visible: true, locked: false, order: 3 },
  { id: "s_researchers", nameAr: "الباحثون", nameEn: "Researchers", path: "/researchers", icon: "📚", visible: true, locked: false, order: 4 },
  { id: "s_inventors", nameAr: "المخترعون", nameEn: "Inventors", path: "/inventors", icon: "💡", visible: true, locked: false, order: 5 },
  { id: "s_events", nameAr: "الفعاليات", nameEn: "Events", path: "/events", icon: "📅", visible: true, locked: false, order: 6 },
  { id: "s_courses", nameAr: "الدورات", nameEn: "Courses", path: "/courses", icon: "🎓", visible: true, locked: false, order: 7 },
  { id: "s_awards", nameAr: "الجوائز", nameEn: "Awards", path: "/awards", icon: "🏆", visible: true, locked: false, order: 8 },
  { id: "s_committees", nameAr: "اللجان", nameEn: "Committees", path: "/committees", icon: "👥", visible: true, locked: false, order: 9 },
  { id: "s_library", nameAr: "المكتبة الرقمية", nameEn: "Digital Library", path: "/library", icon: "📖", visible: true, locked: false, order: 10 },
  { id: "s_financial", nameAr: "النظام المالي", nameEn: "Financial", path: "/financial", icon: "💰", visible: true, locked: false, order: 11 },
  { id: "s_payments", nameAr: "نظام الدفع", nameEn: "Payments", path: "/payments", icon: "💳", visible: true, locked: false, order: 12 },
  { id: "s_ai", nameAr: "مركز الذكاء الاصطناعي", nameEn: "AI Center", path: "/ai", icon: "✨", visible: true, locked: false, order: 13 },
  { id: "s_reports", nameAr: "التقارير", nameEn: "Reports", path: "/reports", icon: "📈", visible: true, locked: false, order: 14 },
  { id: "s_certificates", nameAr: "الشهادات الرقمية", nameEn: "Certificates", path: "/certificates", icon: "🏅", visible: true, locked: false, order: 15 },
  { id: "s_notifications", nameAr: "الإشعارات", nameEn: "Notifications", path: "/notifications", icon: "🔔", visible: true, locked: false, order: 16 },
  { id: "s_documents", nameAr: "إدارة الوثائق", nameEn: "Documents", path: "/documents", icon: "📁", visible: true, locked: false, order: 17 },
  { id: "s_workflow", nameAr: "سير العمل", nameEn: "Workflow", path: "/workflow", icon: "🔄", visible: true, locked: false, order: 18 },
  { id: "s_partnerships", nameAr: "الشراكات", nameEn: "Partnerships", path: "/partnerships", icon: "🤝", visible: true, locked: false, order: 19 },
  { id: "s_executive", nameAr: "لوحة الرئيسة", nameEn: "Executive Dashboard", path: "/executive", icon: "👑", visible: true, locked: false, order: 20 },
  { id: "s_about", nameAr: "من نحن", nameEn: "About Us", path: "/about-us", icon: "🏛️", visible: true, locked: false, order: 21 },
  { id: "s_settings", nameAr: "الإعدادات", nameEn: "Settings", path: "/settings", icon: "⚙️", visible: true, locked: true, order: 22 },
];

const DEFAULT_TEXTS: CMSText[] = [
  { id: "t1", key: "hero_title", ar: "منصة البحث والابتكار في مملكة البحرين", en: "Research & Innovation Platform in Bahrain", location: "الصفحة الرئيسية - العنوان الكبير", editable: true },
  { id: "t2", key: "hero_subtitle", ar: "منصة رقمية متكاملة مدعومة بالذكاء الاصطناعي تدعم الباحثين والمخترعين", en: "AI-powered digital platform supporting researchers and inventors", location: "الصفحة الرئيسية - العنوان الفرعي", editable: true },
  { id: "t3", key: "cta_button", ar: "ابدأ الآن", en: "Get Started", location: "الصفحة الرئيسية - زر الدعوة للتصرف", editable: true },
  { id: "t4", key: "nav_about", ar: "عن الجمعية", en: "About", location: "شريط التنقل", editable: true },
  { id: "t5", key: "nav_services", ar: "خدماتنا", en: "Services", location: "شريط التنقل", editable: true },
  { id: "t6", key: "footer_rights", ar: "الجمعية البحرينية للباحثين والمخترعين. جميع الحقوق محفوظة", en: "Bahrain Researchers And Inventors Society. All Rights Reserved", location: "الفوتر", editable: true },
  { id: "t7", key: "login_title", ar: "تسجيل الدخول إلى BRAINS", en: "Sign in to BRAINS", location: "صفحة تسجيل الدخول", editable: true },
  { id: "t8", key: "dashboard_welcome", ar: "مرحباً بك في لوحة التحكم", en: "Welcome to the Dashboard", location: "لوحة التحكم", editable: true },
  { id: "t9", key: "members_title", ar: "إدارة العضويات", en: "Membership Management", location: "صفحة الأعضاء - العنوان", editable: true },
  { id: "t10", key: "contact_address", ar: "المنامة، مملكة البحرين، ص.ب 12345", en: "Manama, Kingdom of Bahrain, P.O. Box 12345", location: "قسم تواصل معنا", editable: true },
];

const DEFAULT_SETTINGS: PlatformSettings = {
  nameAr: "برينز",
  nameEn: "BRAINS",
  taglineAr: "الجمعية البحرينية للباحثين والمخترعين",
  taglineEn: "Bahrain Researchers And Inventors Society",
  logoUrl: "",
  primaryColor: "#1B6CB5",
  secondaryColor: "#0694A2",
  footerTextAr: "جميع الحقوق محفوظة © 2025 BRAINS",
  footerTextEn: "All Rights Reserved © 2025 BRAINS",
  welcomeMessageAr: "مرحباً بكم في منصة الجمعية البحرينية للباحثين والمخترعين",
  welcomeMessageEn: "Welcome to the Bahrain Researchers And Inventors Society platform",
  enableRegistration: true,
  maintenanceMode: false,
  language: "ar",
};

function getCMSData() {
  const stored = localStorage.getItem(CMS_STORAGE);
  if (stored) return JSON.parse(stored);
  const defaults = { sections: DEFAULT_SECTIONS, texts: DEFAULT_TEXTS, settings: DEFAULT_SETTINGS };
  localStorage.setItem(CMS_STORAGE, JSON.stringify(defaults));
  return defaults;
}

function saveCMSData(data: any) {
  localStorage.setItem(CMS_STORAGE, JSON.stringify(data));
  window.dispatchEvent(new Event("brains_data_changed"));
}

type TabType = "sections" | "texts" | "settings" | "branding" | "homepage";

export default function PlatformCMS() {
  const { t, language } = useApp();
  const [activeTab, setActiveTab] = useState<TabType>("sections");
  const [cmsData, setCMSData] = useState(getCMSData);
  const [sections, setSections] = useState<CMSSection[]>(cmsData.sections || DEFAULT_SECTIONS);
  const [texts, setTexts] = useState<CMSText[]>(cmsData.texts || DEFAULT_TEXTS);
  const [settings, setSettings] = useState<PlatformSettings>(cmsData.settings || DEFAULT_SETTINGS);
  const [homepageData, setHomepageData] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("brains_homepage_data") || "{}");
    } catch { return {}; }
  });
  const [editTextId, setEditTextId] = useState<string | null>(null);
  const [editTextVal, setEditTextVal] = useState({ ar: "", en: "" });
  const [newSection, setNewSection] = useState({ nameAr: "", nameEn: "", path: "", icon: "📌" });
  const [showAddSection, setShowAddSection] = useState(false);
  const [savedMsg, setSavedMsg] = useState(false);
  const [uploading, setUploading] = useState(false);

  const saveAll = () => {
    const data = { sections, texts, settings };
    saveCMSData(data);
    localStorage.setItem("brains_homepage_data", JSON.stringify(homepageData));
    setSavedMsg(true);
    setTimeout(() => setSavedMsg(false), 2000);
  };

  // ── Sections handlers ───
  const toggleVisible = (id: string) => {
    const updated = sections.map(s => s.id === id && !s.locked ? { ...s, visible: !s.visible } : s);
    setSections(updated);
  };

  const toggleLocked = (id: string) => {
    const updated = sections.map(s => s.id === id ? { ...s, locked: !s.locked } : s);
    setSections(updated);
  };

  const moveUp = (id: string) => {
    const idx = sections.findIndex(s => s.id === id);
    if (idx <= 0) return;
    const updated = [...sections];
    [updated[idx - 1], updated[idx]] = [updated[idx], updated[idx - 1]];
    setSections(updated.map((s, i) => ({ ...s, order: i + 1 })));
  };

  const moveDown = (id: string) => {
    const idx = sections.findIndex(s => s.id === id);
    if (idx >= sections.length - 1) return;
    const updated = [...sections];
    [updated[idx + 1], updated[idx]] = [updated[idx], updated[idx + 1]];
    setSections(updated.map((s, i) => ({ ...s, order: i + 1 })));
  };

  const removeSection = (id: string) => {
    const sec = sections.find(s => s.id === id);
    if (sec?.locked) { alert(t("هذا القسم مقفل ولا يمكن حذفه", "This section is locked and cannot be deleted")); return; }
    if (!confirm(t("حذف هذا القسم؟", "Delete this section?"))) return;
    setSections(sections.filter(s => s.id !== id));
  };

  const addSection = () => {
    if (!newSection.nameAr.trim() || !newSection.path.trim()) return;
    const sec: CMSSection = {
      id: `s_${Date.now()}`,
      nameAr: newSection.nameAr,
      nameEn: newSection.nameEn || newSection.nameAr,
      path: newSection.path.startsWith("/") ? newSection.path : `/${newSection.path}`,
      icon: newSection.icon || "📌",
      visible: true,
      locked: false,
      order: sections.length + 1,
    };
    setSections([...sections, sec]);
    setNewSection({ nameAr: "", nameEn: "", path: "", icon: "📌" });
    setShowAddSection(false);
  };

  // ── Texts handlers ───
  const startEditText = (text: CMSText) => {
    setEditTextId(text.id);
    setEditTextVal({ ar: text.ar, en: text.en });
  };

  const saveTextEdit = (id: string) => {
    setTexts(prev => prev.map(t => t.id === id ? { ...t, ar: editTextVal.ar, en: editTextVal.en } : t));
    setEditTextId(null);
  };

  const deleteText = (id: string) => {
    setTexts(prev => prev.filter(t => t.id !== id));
  };

  const addText = () => {
    const newText: CMSText = {
      id: `t_${Date.now()}`,
      key: `custom_${Date.now()}`,
      ar: t("نص عربي جديد", "New Arabic Text"),
      en: "New English Text",
      location: t("عام", "General"),
      editable: true,
    };
    setTexts(prev => [...prev, newText]);
    startEditText(newText);
  };

  // ── Logo upload ───
  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const path = `logos/${Date.now()}.${file.name.split(".").pop()}`;
      const { error } = await supabase.storage.from("brains-files").upload(path, file);
      if (!error) {
        const { data } = supabase.storage.from("brains-files").getPublicUrl(path);
        setSettings(s => ({ ...s, logoUrl: data.publicUrl }));
      }
    } finally { setUploading(false); }
  };

  const visibleCount = sections.filter(s => s.visible).length;

  const tabs: { id: TabType; ar: string; en: string; icon: React.ElementType }[] = [
    { id: "sections", ar: "الأقسام والترتيب", en: "Sections & Order", icon: Layers },
    { id: "texts", ar: "النصوص والمحتوى", en: "Texts & Content", icon: Type },
    { id: "homepage", ar: "الصفحة الرئيسية", en: "Homepage", icon: Globe },
    { id: "settings", ar: "إعدادات المنصة", en: "Platform Settings", icon: Settings },
    { id: "branding", ar: "الهوية البصرية", en: "Branding", icon: Palette },
  ];

  return (
    <div className="space-y-6 animate-slide-in">
      <div className="page-header flex flex-col sm:flex-row sm:items-center gap-4">
        <div>
          <h1 className="section-title flex items-center gap-2">
            <Layers className="w-6 h-6 text-primary" />
            {t("إدارة محتوى المنصة (CMS)", "Platform Content Management (CMS)")}
          </h1>
          <p className="section-subtitle">{t("تحكم كامل في أقسام المنصة والنصوص والإعدادات وترتيب القوائم", "Full control over platform sections, texts, settings and navigation order")}</p>
        </div>
        <button onClick={saveAll} className="btn-primary gap-2 text-sm py-2 sm:ms-auto">
          <Save className="w-4 h-4" />
          {savedMsg ? t("✅ تم الحفظ!", "✅ Saved!") : t("حفظ جميع التغييرات", "Save All Changes")}
        </button>
      </div>

      {/* Stats summary */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { icon: Layers, label: t("إجمالي الأقسام", "Total Sections"), value: sections.length, color: "text-blue-600", bg: "bg-blue-500/10" },
          { icon: Eye, label: t("مرئية", "Visible"), value: visibleCount, color: "text-emerald-600", bg: "bg-emerald-500/10" },
          { icon: EyeOff, label: t("مخفية", "Hidden"), value: sections.length - visibleCount, color: "text-amber-600", bg: "bg-amber-500/10" },
          { icon: Type, label: t("نصوص قابلة للتعديل", "Editable Texts"), value: texts.filter(t => t.editable).length, color: "text-purple-600", bg: "bg-purple-500/10" },
        ].map(s => (
          <div key={s.label} className="stat-card">
            <div className={`w-11 h-11 rounded-xl ${s.bg} flex items-center justify-center mb-3`}><s.icon className={`w-5 h-5 ${s.color}`} /></div>
            <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
            <p className="text-xs text-muted-foreground">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-muted/40 rounded-2xl p-1 overflow-x-auto">
        {tabs.map(tab => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                  className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-sm font-medium transition-all whitespace-nowrap ${activeTab === tab.id ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}>
            <tab.icon className="w-4 h-4" />
            {t(tab.ar, tab.en)}
          </button>
        ))}
      </div>

      {/* ── SECTIONS TAB ── */}
      {activeTab === "sections" && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">{t("اسحب أو استخدم الأسهم لإعادة الترتيب • انقر على العين لإخفاء/إظهار قسم", "Use arrows to reorder • Click eye to show/hide section")}</p>
            <button onClick={() => setShowAddSection(!showAddSection)} className="btn-outline text-sm py-2 gap-1"><Plus className="w-4 h-4" />{t("إضافة قسم", "Add Section")}</button>
          </div>

          {showAddSection && (
            <div className="rounded-2xl border border-primary/20 bg-primary/5 p-4 space-y-3">
              <h4 className="font-semibold text-foreground text-sm">{t("إضافة قسم جديد", "Add New Section")}</h4>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div><label className="block text-xs font-semibold mb-1 text-foreground">{t("الاسم عربي", "Arabic Name")} *</label><input dir="rtl" type="text" value={newSection.nameAr} onChange={e => setNewSection(s => ({ ...s, nameAr: e.target.value }))} className="form-input text-sm" /></div>
                <div><label className="block text-xs font-semibold mb-1 text-foreground">{t("الاسم إنجليزي", "English Name")}</label><input dir="ltr" type="text" value={newSection.nameEn} onChange={e => setNewSection(s => ({ ...s, nameEn: e.target.value }))} className="form-input text-sm" /></div>
                <div><label className="block text-xs font-semibold mb-1 text-foreground">{t("المسار", "Path")} *</label><input dir="ltr" type="text" value={newSection.path} onChange={e => setNewSection(s => ({ ...s, path: e.target.value }))} className="form-input text-sm" placeholder="/my-section" /></div>
                <div><label className="block text-xs font-semibold mb-1 text-foreground">{t("الأيقونة (Emoji)", "Icon (Emoji)")}</label><input type="text" value={newSection.icon} onChange={e => setNewSection(s => ({ ...s, icon: e.target.value }))} className="form-input text-sm" placeholder="📌" /></div>
              </div>
              <div className="flex gap-2">
                <button onClick={() => setShowAddSection(false)} className="btn-outline text-sm py-2 flex-1">{t("إلغاء", "Cancel")}</button>
                <button onClick={addSection} className="btn-primary text-sm py-2 flex-1 gap-1"><Check className="w-4 h-4" />{t("إضافة", "Add")}</button>
              </div>
            </div>
          )}

          <div className="rounded-2xl border border-border bg-card overflow-hidden">
            {sections.map((sec, idx) => (
              <div key={sec.id} className={`flex items-center gap-3 p-3 border-b border-border last:border-0 hover:bg-muted/20 transition-colors ${!sec.visible ? "opacity-50" : ""}`}>
                <div className="flex flex-col gap-0.5 shrink-0">
                  <button onClick={() => moveUp(sec.id)} disabled={idx === 0} className="p-0.5 rounded hover:bg-muted disabled:opacity-30 text-muted-foreground"><ChevronUp className="w-3.5 h-3.5" /></button>
                  <button onClick={() => moveDown(sec.id)} disabled={idx === sections.length - 1} className="p-0.5 rounded hover:bg-muted disabled:opacity-30 text-muted-foreground"><ChevronDown className="w-3.5 h-3.5" /></button>
                </div>
                <GripVertical className="w-4 h-4 text-muted-foreground/40 shrink-0" />
                <span className="text-xl shrink-0">{sec.icon}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-foreground">{language === "ar" ? sec.nameAr : sec.nameEn}</p>
                  <p className="text-xs text-muted-foreground font-mono">{sec.path}</p>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  {/* Visible toggle */}
                  <button onClick={() => toggleVisible(sec.id)} disabled={sec.locked}
                          className={`p-1.5 rounded-lg transition-colors ${sec.visible ? "text-emerald-600 hover:bg-emerald-500/10" : "text-muted-foreground hover:bg-muted"} ${sec.locked ? "opacity-40 cursor-not-allowed" : ""}`}
                          title={sec.visible ? t("إخفاء", "Hide") : t("إظهار", "Show")}>
                    {sec.visible ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                  </button>
                  {/* Lock toggle */}
                  <button onClick={() => toggleLocked(sec.id)}
                          className={`p-1.5 rounded-lg transition-colors ${sec.locked ? "text-amber-600 hover:bg-amber-500/10" : "text-muted-foreground hover:bg-muted"}`}
                          title={sec.locked ? t("فك القفل", "Unlock") : t("قفل", "Lock")}>
                    {sec.locked ? <Lock className="w-4 h-4" /> : <Unlock className="w-4 h-4" />}
                  </button>
                  {/* Visibility badge */}
                  <span className={`badge text-[10px] ${sec.visible ? "status-active" : "status-inactive"}`}>
                    {sec.visible ? t("مرئي", "Visible") : t("مخفي", "Hidden")}
                  </span>
                  {/* Delete */}
                  {!sec.locked && (
                    <button onClick={() => removeSection(sec.id)} className="p-1.5 rounded-lg text-muted-foreground hover:text-destructive hover:bg-red-500/10 transition-colors">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── TEXTS TAB ── */}
      {activeTab === "texts" && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">{t("تعديل جميع النصوص الظاهرة في المنصة", "Edit all texts displayed in the platform")}</p>
            <button onClick={addText} className="btn-outline text-sm py-2 gap-1"><Plus className="w-4 h-4" />{t("نص جديد", "New Text")}</button>
          </div>
          <div className="space-y-2">
            {texts.map(txt => (
              <div key={txt.id} className="rounded-2xl border border-border bg-card p-4">
                <div className="flex items-start gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-xs font-mono text-primary bg-primary/10 px-2 py-0.5 rounded-lg">{txt.key}</span>
                      <span className="text-xs text-muted-foreground">{txt.location}</span>
                    </div>
                    {editTextId === txt.id ? (
                      <div className="space-y-2">
                        <div><label className="block text-xs font-semibold mb-1 text-foreground">{t("النص العربي", "Arabic Text")}</label>
                          <textarea dir="rtl" value={editTextVal.ar} onChange={e => setEditTextVal(v => ({ ...v, ar: e.target.value }))} className="form-input resize-none h-16 text-sm w-full" /></div>
                        <div><label className="block text-xs font-semibold mb-1 text-foreground">{t("النص الإنجليزي", "English Text")}</label>
                          <textarea dir="ltr" value={editTextVal.en} onChange={e => setEditTextVal(v => ({ ...v, en: e.target.value }))} className="form-input resize-none h-16 text-sm w-full" /></div>
                        <div className="flex gap-2">
                          <button onClick={() => setEditTextId(null)} className="btn-outline text-xs py-1.5 gap-1"><X className="w-3.5 h-3.5" />{t("إلغاء", "Cancel")}</button>
                          <button onClick={() => saveTextEdit(txt.id)} className="btn-primary text-xs py-1.5 gap-1"><Check className="w-3.5 h-3.5" />{t("حفظ", "Save")}</button>
                        </div>
                      </div>
                    ) : (
                      <div>
                        <p className="text-sm text-foreground font-medium">{txt.ar}</p>
                        <p className="text-xs text-muted-foreground mt-0.5" dir="ltr">{txt.en}</p>
                      </div>
                    )}
                  </div>
                  {editTextId !== txt.id && (
                    <div className="flex gap-1 shrink-0">
                      {txt.editable && (
                        <button onClick={() => startEditText(txt)} className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-primary"><Edit className="w-3.5 h-3.5" /></button>
                      )}
                      <button onClick={() => deleteText(txt.id)} className="p-1.5 rounded-lg hover:bg-red-500/10 text-muted-foreground hover:text-destructive"><Trash2 className="w-3.5 h-3.5" /></button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── HOMEPAGE TAB ── */}
      {activeTab === "homepage" && (
        <div className="space-y-5">
          {/* Stats Section */}
          <div className="rounded-2xl border border-border bg-card p-5">
            <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
              <BarChart2Icon className="w-5 h-5 text-primary" />{t("الأرقام الإحصائية", "Statistics Numbers")}
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {[
                { key: "stat_members", label: t("عدد الأعضاء", "Members Count"), default: "1,284+" },
                { key: "stat_papers", label: t("عدد الأبحاث", "Papers Count"), default: "456+" },
                { key: "stat_inventions", label: t("عدد الاختراعات", "Inventions Count"), default: "89+" },
                { key: "stat_ai", label: t("استخدام AI", "AI Usage"), default: "18K+" },
              ].map(s => (
                <div key={s.key}>
                  <label className="block text-xs font-semibold mb-1.5 text-foreground">{s.label}</label>
                  <input type="text" value={homepageData[s.key] || s.default}
                         onChange={e => setHomepageData((d: any) => ({ ...d, [s.key]: e.target.value }))}
                         className="form-input text-sm" />
                </div>
              ))}
            </div>
          </div>

          {/* Contact Info */}
          <div className="rounded-2xl border border-border bg-card p-5">
            <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
              <AlignLeft className="w-5 h-5 text-primary" />{t("بيانات التواصل", "Contact Information")}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                { key: "contact_phone", label: t("رقم الهاتف", "Phone"), default: "+973 39611193", dir: "ltr" },
                { key: "contact_email", label: t("البريد الإلكتروني", "Email"), default: "BRAINS@youth.bh", dir: "ltr" },
                { key: "contact_website", label: t("الموقع الإلكتروني", "Website"), default: "BRAINS-BH.ORG", dir: "ltr" },
                { key: "contact_address", label: t("العنوان", "Address"), default: "المنامة، مملكة البحرين", dir: "rtl" },
              ].map(item => (
                <div key={item.key}>
                  <label className="block text-xs font-semibold mb-1.5 text-foreground">{item.label}</label>
                  <input dir={item.dir as "ltr" | "rtl"} type="text"
                         value={homepageData[item.key] || item.default}
                         onChange={e => setHomepageData((d: any) => ({ ...d, [item.key]: e.target.value }))}
                         className="form-input text-sm" />
                </div>
              ))}
            </div>
          </div>

          {/* Hero Banner Upload */}
          <div className="rounded-2xl border border-border bg-card p-5">
            <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
              <Image className="w-5 h-5 text-primary" />{t("صورة البانر الرئيسي", "Hero Banner Image")}
            </h3>
            <div className="space-y-3">
              {homepageData.hero_image && (
                <div className="relative rounded-xl overflow-hidden h-40 bg-muted">
                  <img src={homepageData.hero_image} alt="Hero" className="w-full h-full object-cover" />
                  <button onClick={() => setHomepageData((d: any) => ({ ...d, hero_image: "" }))}
                          className="absolute top-2 end-2 w-8 h-8 bg-red-500 text-white rounded-full flex items-center justify-center">
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}
              <div className="flex gap-3">
                <label className="btn-primary text-sm py-2 cursor-pointer gap-1.5 flex items-center">
                  <Upload className="w-4 h-4" />{t("رفع صورة البانر", "Upload Banner")}
                  <input type="file" accept="image/*" className="hidden" onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const path = `hero/${Date.now()}.${file.name.split(".").pop()}`;
                    const { error } = await supabase.storage.from("brains-files").upload(path, file);
                    if (!error) {
                      const { data } = supabase.storage.from("brains-files").getPublicUrl(path);
                      setHomepageData((d: any) => ({ ...d, hero_image: data.publicUrl }));
                    }
                  }} />
                </label>
                <div className="flex-1">
                  <input dir="ltr" type="url" placeholder="https://..." className="form-input text-sm"
                         value={homepageData.hero_image || ""}
                         onChange={e => setHomepageData((d: any) => ({ ...d, hero_image: e.target.value }))} />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── SETTINGS TAB ── */}
      {activeTab === "settings" && (
        <div className="space-y-5">
          <div className="rounded-2xl border border-border bg-card p-5">
            <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2"><Settings className="w-5 h-5 text-primary" />{t("اسم ووصف المنصة", "Platform Name & Description")}</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div><label className="block text-xs font-semibold mb-1.5 text-foreground">{t("اسم المنصة بالعربية", "Platform Name (Arabic)")}</label><input dir="rtl" type="text" value={settings.nameAr} onChange={e => setSettings(s => ({ ...s, nameAr: e.target.value }))} className="form-input" /></div>
              <div><label className="block text-xs font-semibold mb-1.5 text-foreground">{t("اسم المنصة بالإنجليزية", "Platform Name (English)")}</label><input dir="ltr" type="text" value={settings.nameEn} onChange={e => setSettings(s => ({ ...s, nameEn: e.target.value }))} className="form-input" /></div>
              <div><label className="block text-xs font-semibold mb-1.5 text-foreground">{t("الشعار الفرعي بالعربية", "Tagline (Arabic)")}</label><input dir="rtl" type="text" value={settings.taglineAr} onChange={e => setSettings(s => ({ ...s, taglineAr: e.target.value }))} className="form-input" /></div>
              <div><label className="block text-xs font-semibold mb-1.5 text-foreground">{t("الشعار الفرعي بالإنجليزية", "Tagline (English)")}</label><input dir="ltr" type="text" value={settings.taglineEn} onChange={e => setSettings(s => ({ ...s, taglineEn: e.target.value }))} className="form-input" /></div>
              <div className="sm:col-span-2"><label className="block text-xs font-semibold mb-1.5 text-foreground">{t("رسالة الترحيب (عربي)", "Welcome Message (Arabic)")}</label><textarea dir="rtl" value={settings.welcomeMessageAr} onChange={e => setSettings(s => ({ ...s, welcomeMessageAr: e.target.value }))} className="form-input resize-none h-20" /></div>
              <div className="sm:col-span-2"><label className="block text-xs font-semibold mb-1.5 text-foreground">{t("رسالة الترحيب (إنجليزي)", "Welcome Message (English)")}</label><textarea dir="ltr" value={settings.welcomeMessageEn} onChange={e => setSettings(s => ({ ...s, welcomeMessageEn: e.target.value }))} className="form-input resize-none h-20" /></div>
              <div><label className="block text-xs font-semibold mb-1.5 text-foreground">{t("نص الفوتر (عربي)", "Footer Text (Arabic)")}</label><input dir="rtl" type="text" value={settings.footerTextAr} onChange={e => setSettings(s => ({ ...s, footerTextAr: e.target.value }))} className="form-input" /></div>
              <div><label className="block text-xs font-semibold mb-1.5 text-foreground">{t("نص الفوتر (إنجليزي)", "Footer Text (English)")}</label><input dir="ltr" type="text" value={settings.footerTextEn} onChange={e => setSettings(s => ({ ...s, footerTextEn: e.target.value }))} className="form-input" /></div>
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-card p-5">
            <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2"><Globe className="w-5 h-5 text-primary" />{t("إعدادات النظام", "System Settings")}</h3>
            <div className="space-y-3">
              {[
                { key: "enableRegistration", ar: "تفعيل التسجيل الجديد", en: "Enable New Registration", desc: t("السماح للمستخدمين الجدد بالتسجيل", "Allow new users to register") },
                { key: "maintenanceMode", ar: "وضع الصيانة", en: "Maintenance Mode", desc: t("عرض صفحة الصيانة للزوار", "Show maintenance page to visitors") },
              ].map(item => (
                <div key={item.key} className="flex items-center justify-between p-4 rounded-xl border border-border">
                  <div>
                    <p className="text-sm font-semibold text-foreground">{t(item.ar, item.en)}</p>
                    <p className="text-xs text-muted-foreground">{item.desc}</p>
                  </div>
                  <button onClick={() => setSettings(s => ({ ...s, [item.key]: !s[item.key as keyof PlatformSettings] }))}
                          className={`w-12 h-6 rounded-full transition-colors relative ${settings[item.key as keyof PlatformSettings] ? "bg-primary" : "bg-muted"}`}>
                    <div className={`w-4 h-4 bg-white rounded-full absolute top-1 shadow transition-all ${settings[item.key as keyof PlatformSettings] ? "end-1" : "start-1"}`} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ── BRANDING TAB ── */}
      {activeTab === "branding" && (
        <div className="space-y-5">
          {/* Logo Upload */}
          <div className="rounded-2xl border border-border bg-card p-5">
            <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2"><Image className="w-5 h-5 text-primary" />{t("الشعار (Logo)", "Logo")}</h3>
            <div className="flex items-center gap-6">
              <div className="w-24 h-24 rounded-2xl border-2 border-dashed border-border flex items-center justify-center bg-muted/20 overflow-hidden">
                {settings.logoUrl ? (
                  <img src={settings.logoUrl} alt="Logo" className="w-full h-full object-contain" />
                ) : (
                  <img src={brainsLogo} alt="BRAINS" className="w-full h-full object-contain p-1" />
                )}
              </div>
              <div className="space-y-3">
                <p className="text-sm text-muted-foreground">{t("ارفع شعار المنصة (PNG أو SVG أو JPEG)", "Upload platform logo (PNG, SVG, or JPEG)")}</p>
                <div className="flex gap-2">
                  <label className="btn-primary text-sm py-2 cursor-pointer gap-1.5 flex items-center">
                    <Upload className="w-4 h-4" />{uploading ? t("جاري الرفع...", "Uploading...") : t("رفع الشعار", "Upload Logo")}
                    <input type="file" accept="image/*" className="hidden" onChange={handleLogoUpload} disabled={uploading} />
                  </label>
                  {settings.logoUrl && (
                    <button onClick={() => setSettings(s => ({ ...s, logoUrl: "" }))} className="btn-outline text-sm py-2 gap-1"><RefreshCw className="w-4 h-4" />{t("إعادة الضبط", "Reset")}</button>
                  )}
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1 text-foreground">{t("أو أدخل رابط الشعار", "Or enter logo URL")}</label>
                  <input dir="ltr" type="url" value={settings.logoUrl} onChange={e => setSettings(s => ({ ...s, logoUrl: e.target.value }))} className="form-input text-sm" placeholder="https://..." />
                </div>
              </div>
            </div>
          </div>

          {/* Colors */}
          <div className="rounded-2xl border border-border bg-card p-5">
            <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2"><Palette className="w-5 h-5 text-primary" />{t("ألوان المنصة", "Platform Colors")}</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {[
                { key: "primaryColor", ar: "اللون الأساسي (Primary)", en: "Primary Color" },
                { key: "secondaryColor", ar: "اللون الثانوي (Secondary)", en: "Secondary Color" },
              ].map(item => (
                <div key={item.key}>
                  <label className="block text-sm font-semibold text-foreground mb-3">{t(item.ar, item.en)}</label>
                  <div className="flex items-center gap-3">
                    <div className="relative">
                      <input type="color" value={settings[item.key as keyof PlatformSettings] as string}
                             onChange={e => setSettings(s => ({ ...s, [item.key]: e.target.value }))}
                             className="w-14 h-14 rounded-xl border border-border cursor-pointer p-1 bg-card" />
                    </div>
                    <div className="flex-1">
                      <input dir="ltr" type="text" value={settings[item.key as keyof PlatformSettings] as string}
                             onChange={e => setSettings(s => ({ ...s, [item.key]: e.target.value }))}
                             className="form-input text-sm font-mono" />
                    </div>
                    <div className="w-10 h-10 rounded-xl border border-border" style={{ backgroundColor: settings[item.key as keyof PlatformSettings] as string }} />
                  </div>
                </div>
              ))}
            </div>

            {/* Color Preview */}
            <div className="mt-5 rounded-xl border border-border p-4 bg-muted/20">
              <p className="text-xs font-semibold text-muted-foreground mb-3">{t("معاينة الألوان", "Color Preview")}</p>
              <div className="flex gap-3 flex-wrap">
                <button className="px-4 py-2 rounded-xl text-white text-sm font-semibold" style={{ backgroundColor: settings.primaryColor }}>{t("زر رئيسي", "Primary Button")}</button>
                <button className="px-4 py-2 rounded-xl text-white text-sm font-semibold" style={{ backgroundColor: settings.secondaryColor }}>{t("زر ثانوي", "Secondary Button")}</button>
                <div className="h-10 w-24 rounded-xl" style={{ background: `linear-gradient(135deg, ${settings.primaryColor}, ${settings.secondaryColor})` }} />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
