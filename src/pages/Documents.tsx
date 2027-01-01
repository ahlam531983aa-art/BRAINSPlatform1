import { useState, useRef } from "react";
import { FolderOpen, Plus, Upload, Edit, Trash2, X, Check, Download, Eye, Search, FileText, File, Image, Film } from "lucide-react";
import { useApp } from "@/contexts/AppContext";
import { STORAGE_KEYS } from "@/constants";

interface Document {
  id: string;
  nameAr: string;
  nameEn: string;
  type: "pdf" | "word" | "excel" | "image" | "video" | "other";
  category: string;
  description?: string;
  fileSize?: string;
  uploadedBy: string;
  uploadedAt: string;
  access: "public" | "members" | "admin";
  version: string;
  tags: string[];
  status: "active" | "archived";
  dataUrl?: string;
}

function getDocuments(): Document[] {
  const stored = localStorage.getItem(STORAGE_KEYS.DOCUMENTS_DATA);
  if (stored) return JSON.parse(stored);
  const defaults: Document[] = [
    { id: "d1", nameAr: "اللائحة الداخلية للجمعية", nameEn: "Society Internal Regulations", type: "pdf", category: "لوائح", description: "اللائحة الداخلية المعتمدة لعام 2024", fileSize: "2.4 MB", uploadedBy: "المدير العام", uploadedAt: "2024-01-15", access: "public", version: "1.0", tags: ["لوائح", "إدارة"], status: "active" },
    { id: "d2", nameAr: "نموذج طلب العضوية", nameEn: "Membership Application Form", type: "word", category: "نماذج", description: "نموذج رسمي لطلب الانضمام للجمعية", fileSize: "256 KB", uploadedBy: "إدارة العضويات", uploadedAt: "2024-02-01", access: "public", version: "2.1", tags: ["عضوية", "نماذج"], status: "active" },
    { id: "d3", nameAr: "تقرير الأداء السنوي 2024", nameEn: "Annual Performance Report 2024", type: "pdf", category: "تقارير", fileSize: "5.1 MB", uploadedBy: "الإدارة العليا", uploadedAt: "2024-12-31", access: "members", version: "1.0", tags: ["تقارير", "إحصاءات"], status: "active" },
    { id: "d4", nameAr: "دليل إجراءات التحكيم", nameEn: "Peer Review Guidelines", type: "pdf", category: "أدلة", fileSize: "1.8 MB", uploadedBy: "اللجنة العلمية", uploadedAt: "2023-09-01", access: "members", version: "3.0", tags: ["تحكيم", "بحث علمي"], status: "active" },
    { id: "d5", nameAr: "قالب عرض الابتكار", nameEn: "Innovation Pitch Template", type: "other", category: "قوالب", fileSize: "1.2 MB", uploadedBy: "لجنة الابتكار", uploadedAt: "2024-03-10", access: "members", version: "1.5", tags: ["ابتكار", "عرض تقديمي"], status: "active" },
  ];
  localStorage.setItem(STORAGE_KEYS.DOCUMENTS_DATA, JSON.stringify(defaults));
  return defaults;
}

function saveDocuments(data: Document[]) {
  localStorage.setItem(STORAGE_KEYS.DOCUMENTS_DATA, JSON.stringify(data));
}

const FILE_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  pdf: FileText, word: File, excel: File, image: Image, video: Film, other: File,
};

const CATEGORIES = ["لوائح", "نماذج", "تقارير", "أدلة", "قوالب", "عقود", "اتفاقيات", "أخرى"];

export default function DocumentsPage() {
  const { t, language, currentUser } = useApp();
  const [documents, setDocuments] = useState<Document[]>(getDocuments);
  const [showForm, setShowForm] = useState(false);
  const [editItem, setEditItem] = useState<Document | null>(null);
  const [search, setSearch] = useState("");
  const [filterCat, setFilterCat] = useState("all");
  const [tagInput, setTagInput] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [form, setForm] = useState<Partial<Document>>({ type: "pdf", category: "", access: "members", version: "1.0", tags: [], status: "active" });
  const [previewFile, setPreviewFile] = useState<Document | null>(null);

  const filtered = documents.filter(d => {
    const name = language === "ar" ? d.nameAr : d.nameEn;
    const matchSearch = name.toLowerCase().includes(search.toLowerCase()) ||
      d.tags.some(t => t.includes(search));
    const matchCat = filterCat === "all" || d.category === filterCat;
    return matchSearch && matchCat && d.status === "active";
  });

  const openAdd = () => {
    setEditItem(null);
    setForm({ type: "pdf", category: "", access: "members", version: "1.0", tags: [], status: "active" });
    setTagInput("");
    setShowForm(true);
  };

  const openEdit = (item: Document) => {
    setEditItem(item);
    setForm({ ...item });
    setShowForm(true);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const ext = file.name.split(".").pop()?.toLowerCase() || "";
    const type = ext === "pdf" ? "pdf" : ext === "docx" || ext === "doc" ? "word" : ext === "xlsx" || ext === "xls" ? "excel" : ext === "jpg" || ext === "png" || ext === "jpeg" ? "image" : ext === "mp4" || ext === "mov" ? "video" : "other";
    const reader = new FileReader();
    reader.onload = (ev) => {
      setForm(f => ({
        ...f,
        nameAr: f.nameAr || file.name,
        nameEn: f.nameEn || file.name,
        type,
        fileSize: `${(file.size / (1024 * 1024)).toFixed(2)} MB`,
        dataUrl: ev.target?.result as string,
      }));
    };
    reader.readAsDataURL(file);
  };

  const handleSave = () => {
    if (!form.nameAr?.trim() || !form.category) return;
    if (editItem) {
      const updated = documents.map(d => d.id === editItem.id ? { ...d, ...form } as Document : d);
      setDocuments(updated);
      saveDocuments(updated);
    } else {
      const newD: Document = {
        id: `d_${Date.now()}`,
        nameAr: "", nameEn: "", type: "other", category: "", uploadedBy: currentUser?.fullNameAr || "Admin",
        uploadedAt: new Date().toISOString().split("T")[0], access: "members", version: "1.0", tags: [], status: "active",
        ...form,
      } as Document;
      const updated = [newD, ...documents];
      setDocuments(updated);
      saveDocuments(updated);
    }
    setShowForm(false);
  };

  const handleDelete = (id: string) => {
    if (!confirm(t("حذف هذا المستند؟", "Delete this document?"))) return;
    const updated = documents.filter(d => d.id !== id);
    setDocuments(updated);
    saveDocuments(updated);
  };

  const handleArchive = (id: string) => {
    const updated = documents.map(d => d.id === id ? { ...d, status: "archived" as const } : d);
    setDocuments(updated);
    saveDocuments(updated);
  };

  const addTag = () => {
    if (tagInput.trim()) {
      setForm(f => ({ ...f, tags: [...(f.tags || []), tagInput.trim()] }));
      setTagInput("");
    }
  };

  return (
    <div className="space-y-6">
      <div className="page-header flex flex-col sm:flex-row sm:items-center gap-4">
        <div>
          <h1 className="section-title flex items-center gap-2"><FolderOpen className="w-6 h-6" />{t("إدارة الوثائق", "Document Management")}</h1>
          <p className="section-subtitle">{t("حفظ وتنظيم وأرشفة جميع وثائق الجمعية", "Save, organize and archive all society documents")}</p>
        </div>
        <div className="flex gap-2 sm:ms-auto">
          <button onClick={() => { setShowForm(true); setEditItem(null); setTimeout(() => fileInputRef.current?.click(), 100); }} className="btn-outline text-sm py-2 gap-1"><Upload className="w-4 h-4" />{t("رفع ملف", "Upload File")}</button>
          <button onClick={openAdd} className="btn-primary text-sm py-2 gap-1"><Plus className="w-4 h-4" />{t("وثيقة جديدة", "New Document")}</button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: t("إجمالي الوثائق", "Total Documents"), value: documents.filter(d => d.status === "active").length },
          { label: t("متاحة للعموم", "Public"), value: documents.filter(d => d.access === "public").length },
          { label: t("للأعضاء", "Members Only"), value: documents.filter(d => d.access === "members").length },
          { label: t("مؤرشف", "Archived"), value: documents.filter(d => d.status === "archived").length },
        ].map(s => (
          <div key={s.label} className="stat-card text-center">
            <p className="text-2xl font-bold text-foreground">{s.value}</p>
            <p className="text-xs text-muted-foreground">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute start-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input type="text" value={search} onChange={e => setSearch(e.target.value)} className="form-input ps-9 py-2 text-sm" placeholder={t("بحث في الوثائق...", "Search documents...")} />
        </div>
        <select value={filterCat} onChange={e => setFilterCat(e.target.value)} className="form-input py-2 text-sm w-full sm:w-44">
          <option value="all">{t("جميع التصنيفات", "All Categories")}</option>
          {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      {/* Documents Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map(doc => {
          const Icon = FILE_ICONS[doc.type] || File;
          return (
            <div key={doc.id} className="rounded-2xl border border-border bg-card p-5 card-hover group">
              <div className="flex items-start gap-3 mb-3">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                  <Icon className="w-6 h-6 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-foreground text-sm truncate">{language === "ar" ? doc.nameAr : doc.nameEn}</h3>
                  <p className="text-xs text-muted-foreground">{doc.category} • {t("الإصدار", "v")}{doc.version}</p>
                </div>
              </div>
              {doc.description && <p className="text-xs text-muted-foreground mb-3 line-clamp-2">{doc.description}</p>}
              <div className="flex flex-wrap gap-1 mb-3">
                {doc.tags.slice(0, 3).map(tag => <span key={tag} className="px-2 py-0.5 bg-muted rounded-full text-xs text-muted-foreground">{tag}</span>)}
                <span className={`badge text-xs ${doc.access === "public" ? "status-active" : "status-review"}`}>
                  {doc.access === "public" ? t("عام", "Public") : doc.access === "members" ? t("أعضاء", "Members") : t("إدارة", "Admin")}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs text-muted-foreground mb-3">
                <span>{doc.uploadedBy}</span>
                <span>{new Date(doc.uploadedAt).toLocaleDateString(language === "ar" ? "ar-BH" : "en-BH")}</span>
              </div>
              {doc.fileSize && <p className="text-xs text-muted-foreground mb-3">{t("الحجم:", "Size:")} {doc.fileSize}</p>}
              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                {doc.dataUrl && (
                  <button onClick={() => setPreviewFile(doc)} className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-primary" title={t("معاينة", "Preview")}>
                    <Eye className="w-3.5 h-3.5" />
                  </button>
                )}
                <button onClick={() => openEdit(doc)} className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-primary" title={t("تعديل", "Edit")}>
                  <Edit className="w-3.5 h-3.5" />
                </button>
                <button onClick={() => handleArchive(doc.id)} className="p-1.5 rounded-lg hover:bg-amber-50 text-muted-foreground hover:text-amber-600" title={t("أرشفة", "Archive")}>
                  <Download className="w-3.5 h-3.5" />
                </button>
                <button onClick={() => handleDelete(doc.id)} className="p-1.5 rounded-lg hover:bg-red-50 text-muted-foreground hover:text-destructive" title={t("حذف", "Delete")}>
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
        {filtered.length === 0 && (
          <div className="col-span-3 text-center py-16 text-muted-foreground">
            <FolderOpen className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p className="text-sm">{t("لا توجد وثائق", "No documents found")}</p>
          </div>
        )}
      </div>

      {/* Preview Modal */}
      {previewFile && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4">
          <div className="bg-card rounded-2xl border border-border p-4 w-full max-w-3xl max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold text-foreground">{language === "ar" ? previewFile.nameAr : previewFile.nameEn}</h3>
              <button onClick={() => setPreviewFile(null)}><X className="w-4 h-4 text-muted-foreground" /></button>
            </div>
            {previewFile.dataUrl?.startsWith("data:image") && (
              <img src={previewFile.dataUrl} alt="" className="max-h-[70vh] object-contain mx-auto rounded-xl" />
            )}
            {previewFile.dataUrl?.startsWith("data:application/pdf") && (
              <iframe src={previewFile.dataUrl} className="w-full h-[70vh] rounded-xl" />
            )}
            {!previewFile.dataUrl?.startsWith("data:image") && !previewFile.dataUrl?.startsWith("data:application/pdf") && (
              <div className="text-center py-16 text-muted-foreground">
                <File className="w-12 h-12 mx-auto mb-2 opacity-30" />
                <p>{t("المعاينة غير متوفرة لهذا النوع من الملفات", "Preview not available for this file type")}</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-card rounded-2xl border border-border p-6 w-full max-w-md shadow-2xl my-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-foreground">{editItem ? t("تعديل الوثيقة", "Edit Document") : t("وثيقة جديدة", "New Document")}</h3>
              <button onClick={() => setShowForm(false)}><X className="w-4 h-4 text-muted-foreground" /></button>
            </div>
            <input ref={fileInputRef} type="file" className="hidden" onChange={handleFileUpload} accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.jpg,.jpeg,.png,.mp4" />
            <div className="space-y-3 max-h-[65vh] overflow-y-auto">
              <button onClick={() => fileInputRef.current?.click()} className="w-full border-2 border-dashed border-border rounded-xl p-4 text-center hover:border-primary hover:bg-primary/5 transition-all text-sm text-muted-foreground">
                <Upload className="w-5 h-5 mx-auto mb-1 text-primary" />
                {form.fileSize ? `✓ ${form.fileSize} ${t("تم الرفع", "uploaded")}` : t("اضغط لرفع ملف", "Click to upload file")}
              </button>
              <div>
                <label className="block text-xs font-medium text-foreground mb-1">{t("الاسم بالعربية", "Arabic Name")} *</label>
                <input type="text" dir="rtl" value={form.nameAr || ""} onChange={e => setForm(f => ({ ...f, nameAr: e.target.value }))} className="form-input text-sm" />
              </div>
              <div>
                <label className="block text-xs font-medium text-foreground mb-1">{t("الاسم بالإنجليزية", "English Name")}</label>
                <input type="text" dir="ltr" value={form.nameEn || ""} onChange={e => setForm(f => ({ ...f, nameEn: e.target.value }))} className="form-input text-sm" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-foreground mb-1">{t("التصنيف", "Category")} *</label>
                  <select value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))} className="form-input text-sm">
                    <option value="">{t("اختر", "Select")}</option>
                    {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-foreground mb-1">{t("الوصول", "Access")}</label>
                  <select value={form.access} onChange={e => setForm(f => ({ ...f, access: e.target.value as any }))} className="form-input text-sm">
                    <option value="public">{t("عام", "Public")}</option>
                    <option value="members">{t("أعضاء", "Members")}</option>
                    <option value="admin">{t("إدارة", "Admin Only")}</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-foreground mb-1">{t("الوصف", "Description")}</label>
                <textarea value={form.description || ""} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} className="form-input resize-none h-16 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-medium text-foreground mb-1">{t("الوسوم", "Tags")}</label>
                <div className="flex gap-2">
                  <input type="text" value={tagInput} onChange={e => setTagInput(e.target.value)} onKeyDown={e => e.key === "Enter" && addTag()} className="form-input text-sm flex-1" placeholder="Enter +" />
                  <button onClick={addTag} className="btn-secondary text-xs py-2 px-3">{t("إضافة", "Add")}</button>
                </div>
                {(form.tags || []).length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {(form.tags || []).map((tag, i) => (
                      <span key={i} className="flex items-center gap-1 px-2 py-0.5 bg-primary/10 text-primary rounded-full text-xs">
                        {tag}<button onClick={() => setForm(f => ({ ...f, tags: f.tags?.filter((_, j) => j !== i) }))}><X className="w-3 h-3" /></button>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
            <div className="flex gap-3 mt-4">
              <button onClick={() => setShowForm(false)} className="btn-outline flex-1">{t("إلغاء", "Cancel")}</button>
              <button onClick={handleSave} className="btn-primary flex-1 gap-2"><Check className="w-4 h-4" />{t("حفظ", "Save")}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
