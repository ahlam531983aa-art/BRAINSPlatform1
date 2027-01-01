import { useState, useRef, useEffect, useCallback } from "react";
import {
  Award, Download, Printer, Plus, Search, X, Share2, GraduationCap,
  Calendar, Upload, Image as ImageIcon, Pen, Stamp, Trash2, Eye,
  RefreshCw, Star, CheckCircle, FileDown, Archive
} from "lucide-react";
import { useApp } from "@/contexts/AppContext";
import { STORAGE_KEYS } from "@/constants";
import brainsLogo from "@/assets/brains-logo.jpeg";
import { createClient } from "@supabase/supabase-js";
import { toast } from "sonner";

const supabase = createClient(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_ANON_KEY);

interface Certificate {
  id: string;
  certNumber: string;
  recipientAr: string;
  recipientEn: string;
  courseOrEvent: string;
  type: "course" | "event" | "achievement" | "participation";
  issueDate: string;
  expiryDate?: string;
  instructorOrSpeaker?: string;
  description?: string;
  grade?: string;
  hours?: number;
}

interface CertAsset {
  id: string;
  asset_type: "logo" | "signature" | "stamp";
  name: string;
  position?: string;
  url: string;
  is_active: boolean;
  sort_order: number;
}

const TYPE_CONFIG = {
  course: { ar: "دورة تدريبية", en: "Training Course", icon: GraduationCap, color: "from-blue-600 to-blue-800" },
  event: { ar: "فعالية", en: "Event", icon: Calendar, color: "from-teal-600 to-teal-800" },
  achievement: { ar: "إنجاز", en: "Achievement", icon: Award, color: "from-amber-600 to-amber-800" },
  participation: { ar: "مشاركة", en: "Participation", icon: Award, color: "from-purple-600 to-purple-800" },
};

function generateCertNumber(): string {
  const year = new Date().getFullYear();
  const rand = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `BRAINS-${year}-${rand}`;
}

function getCertificates(): Certificate[] {
  const stored = localStorage.getItem("brains_certificates");
  if (stored) return JSON.parse(stored);
  return [];
}

function saveCertificates(data: Certificate[]) {
  localStorage.setItem("brains_certificates", JSON.stringify(data));
  window.dispatchEvent(new Event("brains_data_changed"));
}

function getCoursesOptions() {
  const courses = JSON.parse(localStorage.getItem(STORAGE_KEYS.COURSES_DATA) || "[]");
  const events = JSON.parse(localStorage.getItem(STORAGE_KEYS.EVENTS_DATA) || "[]");
  return [
    ...courses.map((c: any) => ({ name: c.titleAr || c.title_ar, type: "course" as const })),
    ...events.map((e: any) => ({ name: e.titleAr, type: "event" as const })),
  ];
}

const EMPTY_FORM: Partial<Certificate> = {
  recipientAr: "", recipientEn: "", courseOrEvent: "", type: "course",
  issueDate: new Date().toISOString().split("T")[0], grade: "", hours: 0,
};

// ── Asset Manager Tab ──────────────────────────────────────
function AssetManager({ t, language }: { t: any; language: string }) {
  const [assets, setAssets] = useState<CertAsset[]>([]);
  const [uploading, setUploading] = useState<string | null>(null);
  const [newAssetName, setNewAssetName] = useState("");
  const [newAssetPosition, setNewAssetPosition] = useState("");
  const [activeUploadType, setActiveUploadType] = useState<"logo" | "signature" | "stamp">("logo");
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadAssets(); }, []);

  const loadAssets = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.from("certificate_assets").select("*").order("sort_order", { ascending: true });
      if (!error && data) setAssets(data as CertAsset[]);
      else {
        const stored = localStorage.getItem("brains_cert_assets");
        if (stored) setAssets(JSON.parse(stored));
      }
    } catch {
      const stored = localStorage.getItem("brains_cert_assets");
      if (stored) setAssets(JSON.parse(stored));
    } finally { setLoading(false); }
  };

  const saveAssets = (data: CertAsset[]) => {
    localStorage.setItem("brains_cert_assets", JSON.stringify(data));
    window.dispatchEvent(new Event("brains_data_changed"));
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>, type: "logo" | "signature" | "stamp") => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setUploading(type);
    for (const file of files) {
      try {
        const path = `cert-assets/${type}/${Date.now()}-${file.name.replace(/\s/g, "_")}`;
        const { error } = await supabase.storage.from("brains-files").upload(path, file);
        if (!error) {
          const { data: urlData } = supabase.storage.from("brains-files").getPublicUrl(path);
          const assetPayload = {
            asset_type: type,
            name: newAssetName.trim() || file.name.replace(/\.[^/.]+$/, ""),
            position: type === "signature" ? (newAssetPosition || t("التوقيع", "Signature")) : undefined,
            url: urlData.publicUrl,
            is_active: true,
            sort_order: assets.filter(a => a.asset_type === type).length,
          };
          const { data: dbData, error: dbErr } = await supabase.from("certificate_assets").insert(assetPayload).select().single();
          if (!dbErr && dbData) {
            const updated = [...assets, dbData as CertAsset];
            setAssets(updated);
            saveAssets(updated);
          } else {
            const localAsset: CertAsset = { id: `local_${Date.now()}`, ...assetPayload };
            const updated = [...assets, localAsset];
            setAssets(updated);
            saveAssets(updated);
          }
        }
      } catch { /* silent */ }
    }
    setUploading(null);
    setNewAssetName("");
    setNewAssetPosition("");
    toast.success(t("تم رفع الملف بنجاح", "File uploaded successfully"));
    e.target.value = "";
  };

  const toggleActive = async (id: string) => {
    const asset = assets.find(a => a.id === id);
    if (!asset) return;
    const updated = assets.map(a => a.id === id ? { ...a, is_active: !a.is_active } : a);
    setAssets(updated);
    saveAssets(updated);
    await supabase.from("certificate_assets").update({ is_active: !asset.is_active }).eq("id", id);
  };

  const deleteAsset = async (id: string) => {
    if (!confirm(t("حذف هذا العنصر؟", "Delete this asset?"))) return;
    await supabase.from("certificate_assets").delete().eq("id", id);
    const updated = assets.filter(a => a.id !== id);
    setAssets(updated);
    saveAssets(updated);
    toast.success(t("تم الحذف", "Deleted"));
  };

  const ASSET_TYPES: { key: "logo" | "signature" | "stamp"; ar: string; en: string; icon: any; color: string; desc_ar: string; desc_en: string }[] = [
    { key: "logo", ar: "الشعارات", en: "Logos", icon: Star, color: "text-blue-500", desc_ar: "شعارات تظهر في رأس الشهادة", desc_en: "Logos displayed in certificate header" },
    { key: "signature", ar: "التوقيعات الإلكترونية", en: "Signatures", icon: Pen, color: "text-purple-500", desc_ar: "توقيعات مع المنصب", desc_en: "Signatures with position title" },
    { key: "stamp", ar: "الأختام الإلكترونية", en: "Stamps", icon: Stamp, color: "text-amber-500", desc_ar: "أختام رسمية للشهادة", desc_en: "Official stamps for certificate" },
  ];

  if (loading) return (
    <div className="flex items-center justify-center py-12">
      <RefreshCw className="w-6 h-6 text-primary animate-spin me-2" />
      <span className="text-muted-foreground text-sm">{t("جاري التحميل...", "Loading...")}</span>
    </div>
  );

  return (
    <div className="space-y-6">
      {ASSET_TYPES.map(atype => {
        const typeAssets = assets.filter(a => a.asset_type === atype.key);
        const Icon = atype.icon;
        return (
          <div key={atype.key} className="rounded-2xl border border-border bg-card p-5">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                <Icon className={`w-5 h-5 ${atype.color}`} />
              </div>
              <div className="flex-1">
                <h3 className="font-bold text-foreground text-sm">{t(atype.ar, atype.en)}</h3>
                <p className="text-xs text-muted-foreground">{t(atype.desc_ar, atype.desc_en)}</p>
              </div>
              <span className="badge bg-muted text-muted-foreground text-xs">{typeAssets.length} {t("عنصر", "items")}</span>
            </div>

            <div className="rounded-xl border-2 border-dashed border-border p-4 mb-4 bg-muted/20">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
                <div>
                  <label className="block text-xs font-semibold text-foreground mb-1">
                    {t("اسم العنصر (اختياري)", "Asset Name (optional)")}
                  </label>
                  <input type="text" value={newAssetName} onChange={e => setNewAssetName(e.target.value)}
                    className="form-input text-sm py-2" placeholder={t(atype.ar.slice(0, -1), atype.en.slice(0, -1))} />
                </div>
                {atype.key === "signature" && (
                  <div>
                    <label className="block text-xs font-semibold text-foreground mb-1">{t("المنصب / الصفة", "Position / Title")} *</label>
                    <input type="text" value={newAssetPosition} onChange={e => setNewAssetPosition(e.target.value)}
                      className="form-input text-sm py-2" placeholder={t("رئيسة الجمعية", "Society President")} />
                  </div>
                )}
              </div>
              <label className={`flex items-center justify-center gap-2 w-full py-3 rounded-xl cursor-pointer transition-all font-semibold text-sm ${uploading === atype.key ? "bg-muted text-muted-foreground" : "btn-primary"}`}
                onClick={() => setActiveUploadType(atype.key)}>
                {uploading === atype.key ? (
                  <><RefreshCw className="w-4 h-4 animate-spin" />{t("جاري الرفع...", "Uploading...")}</>
                ) : (
                  <><Upload className="w-4 h-4" />{t(`رفع ${atype.ar}`, `Upload ${atype.en}`)}</>
                )}
                <input type="file" accept="image/*" multiple className="hidden"
                  onChange={e => handleUpload(e, atype.key)} disabled={!!uploading} />
              </label>
              <p className="text-center text-[10px] text-muted-foreground mt-1.5">
                {t("يمكن رفع أكثر من ملف • PNG, JPG, SVG", "Multiple files supported • PNG, JPG, SVG")}
              </p>
            </div>

            {typeAssets.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                {typeAssets.map(asset => (
                  <div key={asset.id} className={`rounded-xl border-2 overflow-hidden group transition-all ${asset.is_active ? "border-primary/30 bg-primary/3" : "border-border bg-muted/20 opacity-60"}`}>
                    <div className="aspect-video bg-white flex items-center justify-center p-2 relative">
                      <img src={asset.url} alt={asset.name} className="max-w-full max-h-full object-contain" />
                      {asset.is_active && (
                        <div className="absolute top-1 start-1">
                          <CheckCircle className="w-4 h-4 text-emerald-500" />
                        </div>
                      )}
                    </div>
                    <div className="p-2">
                      <p className="text-xs font-semibold text-foreground truncate">{asset.name}</p>
                      {asset.position && (
                        <p className="text-[10px] text-muted-foreground truncate">{asset.position}</p>
                      )}
                      <div className="flex gap-1 mt-2">
                        <button onClick={() => toggleActive(asset.id)}
                          className={`flex-1 text-[10px] py-1 rounded-lg font-medium transition-all ${asset.is_active ? "bg-amber-500/10 text-amber-600 hover:bg-amber-500/20" : "bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500/20"}`}>
                          {asset.is_active ? t("إلغاء", "Hide") : t("تفعيل", "Show")}
                        </button>
                        <button onClick={() => deleteAsset(asset.id)}
                          className="p-1 rounded-lg bg-red-500/10 text-red-500 hover:bg-red-500/20 transition-all">
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-6 text-muted-foreground">
                <ImageIcon className="w-8 h-8 mx-auto mb-2 opacity-30" />
                <p className="text-xs">{t("لا توجد عناصر مضافة بعد", "No assets added yet")}</p>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

export default function Certificates() {
  const { t, language, currentUser } = useApp();
  const [certs, setCerts] = useState<Certificate[]>(getCertificates);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [previewCert, setPreviewCert] = useState<Certificate | null>(null);
  const [form, setForm] = useState<Partial<Certificate>>(EMPTY_FORM);
  const [activeTab, setActiveTab] = useState<"certs" | "assets">("certs");
  const [certAssets, setCertAssets] = useState<CertAsset[]>([]);
  const certRef = useRef<HTMLDivElement>(null);
  const courseOptions = getCoursesOptions();

  const isOwner = currentUser?.role === "platform_owner" || currentUser?.role === "admin" || currentUser?.role === "president";

  useEffect(() => {
    const stored = localStorage.getItem("brains_cert_assets");
    if (stored) setCertAssets(JSON.parse(stored));
    const handler = () => {
      const stored2 = localStorage.getItem("brains_cert_assets");
      if (stored2) setCertAssets(JSON.parse(stored2));
    };
    window.addEventListener("brains_data_changed", handler);
    return () => window.removeEventListener("brains_data_changed", handler);
  }, []);

  const filtered = certs.filter(c =>
    c.recipientAr.toLowerCase().includes(search.toLowerCase()) ||
    c.recipientEn.toLowerCase().includes(search.toLowerCase()) ||
    c.certNumber.toLowerCase().includes(search.toLowerCase()) ||
    c.courseOrEvent.toLowerCase().includes(search.toLowerCase())
  );

  const handleSave = () => {
    if (!form.recipientAr?.trim() || !form.courseOrEvent?.trim()) return;
    const newCert: Certificate = {
      id: `cert_${Date.now()}`,
      certNumber: generateCertNumber(),
      recipientAr: form.recipientAr || "",
      recipientEn: form.recipientEn || "",
      courseOrEvent: form.courseOrEvent || "",
      type: form.type || "course",
      issueDate: form.issueDate || new Date().toISOString().split("T")[0],
      expiryDate: form.expiryDate,
      instructorOrSpeaker: form.instructorOrSpeaker,
      description: form.description,
      grade: form.grade,
      hours: form.hours,
    };
    const updated = [newCert, ...certs];
    setCerts(updated); saveCertificates(updated);
    setPreviewCert(newCert);
    setShowForm(false);
    toast.success(t("تم إصدار الشهادة", "Certificate issued"));
  };

  const handleDelete = (id: string) => {
    if (!confirm(t("حذف هذه الشهادة؟", "Delete this certificate?"))) return;
    const updated = certs.filter(c => c.id !== id);
    setCerts(updated); saveCertificates(updated);
  };

  const handlePrint = () => window.print();

  const handleShare = (cert: Certificate) => {
    const url = `verify.brains.bh/cert/${cert.certNumber}`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(url);
      toast.success(t("تم نسخ رابط التحقق!", "Verification link copied!"));
    }
  };

  // PDF download: opens a styled print window (A4 landscape)
  const handleDownloadPDF = useCallback((cert: Certificate) => {
    const logos = certAssets.filter(a => a.asset_type === "logo" && a.is_active);
    const sigs = certAssets.filter(a => a.asset_type === "signature" && a.is_active);
    const stamps = certAssets.filter(a => a.asset_type === "stamp" && a.is_active);

    const issueDate = new Date(cert.issueDate).toLocaleDateString(
      language === "ar" ? "ar-BH" : "en-BH",
      { year: "numeric", month: "long", day: "numeric" }
    );

    const certTypeLabel = cert.type === "course" ? t("إتمام الدورة", "Course Completion")
      : cert.type === "event" ? t("مشاركة في الفعالية", "Event Participation")
      : cert.type === "achievement" ? t("إنجاز متميز", "Distinguished Achievement")
      : t("مشاركة", "Participation");

    const logoHtml = logos.length > 0
      ? logos.map(l => `<img src="${l.url}" alt="${l.name}" style="height:56px;width:auto;object-fit:contain;background:white;padding:4px;border-radius:8px;box-shadow:0 2px 8px rgba(0,0,0,0.12);margin:0 6px"/>`).join("")
      : `<img src="${brainsLogo}" alt="BRAINS" style="width:52px;height:52px;border-radius:10px;object-fit:contain;background:white;padding:4px;box-shadow:0 2px 8px rgba(0,0,0,0.12);"/>
         <div style="text-align:start;margin:0 10px"><p style="margin:0;font-size:20px;font-weight:900;color:#1a1a2e;">BRAINS</p><p style="margin:2px 0 0;font-size:10px;color:#6b7280;">الجمعية البحرينية للباحثين والمخترعين</p><p style="margin:1px 0 0;font-size:9px;color:#9ca3af;">Bahrain Researchers And Inventors Society</p></div>`;

    const stampsHtml = stamps.length > 0
      ? stamps.map(s => `<img src="${s.url}" alt="${s.name}" style="width:60px;height:60px;object-fit:contain;opacity:0.82;margin:0 8px"/>`).join("")
      : "";

    const sigsHtml = sigs.length > 0
      ? sigs.map(s => `<div style="text-align:center;margin:0 20px"><img src="${s.url}" alt="${s.name}" style="height:44px;width:auto;object-fit:contain;margin:0 auto 4px;display:block"/><div style="width:130px;height:1px;background:#9ca3af;margin:0 auto 4px;"></div><p style="margin:0;font-size:11px;font-weight:700;color:#374151;">${s.name}</p>${s.position ? `<p style="margin:2px 0 0;font-size:9px;color:#9ca3af;">${s.position}</p>` : ""}</div>`).join("")
      : `<div style="text-align:start;margin-inline-end:40px"><div style="width:130px;height:1px;background:#9ca3af;margin:0 0 4px;"></div><p style="margin:0;font-size:11px;font-weight:700;color:#374151;">${cert.instructorOrSpeaker || t("المدرب", "Instructor")}</p><p style="margin:2px 0 0;font-size:9px;color:#9ca3af;">${t("المدرب / المنظم", "Instructor / Organizer")}</p></div><div style="text-align:end"><div style="width:130px;height:1px;background:#9ca3af;margin:0 0 4px;margin-inline-start:auto;"></div><p style="margin:0;font-size:11px;font-weight:700;color:#374151;">${t("رئيسة الجمعية", "Society President")}</p><p style="margin:2px 0 0;font-size:9px;color:#9ca3af;">BRAINS</p></div>`;

    const printHtml = `<!DOCTYPE html>
<html dir="${language === "ar" ? "rtl" : "ltr"}" lang="${language}">
<head>
<meta charset="UTF-8"/>
<title>${t("شهادة", "Certificate")} - ${cert.certNumber}</title>
<style>
  @page { size: A4 landscape; margin: 8mm; }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { background: white; font-family: Arial, 'Cairo', sans-serif; }
  .cert {
    width: 100%; height: 190mm;
    background: linear-gradient(135deg, #fefce8 0%, #fff7ed 30%, #fefce8 70%, #fffbeb 100%);
    border: 4px double rgba(245,158,11,0.45);
    border-radius: 14px;
    position: relative;
    padding: 28px 40px;
    display: flex; flex-direction: column; align-items: center; justify-content: center;
    text-align: center;
  }
  .corner { position: absolute; width: 28px; height: 28px; border-color: #f59e0b; border-style: solid; }
  .c-tl { top: 10px; left: 10px; border-width: 3px 0 0 3px; border-radius: 7px 0 0 0; }
  .c-tr { top: 10px; right: 10px; border-width: 3px 3px 0 0; border-radius: 0 7px 0 0; }
  .c-bl { bottom: 10px; left: 10px; border-width: 0 0 3px 3px; border-radius: 0 0 0 7px; }
  .c-br { bottom: 10px; right: 10px; border-width: 0 3px 3px 0; border-radius: 0 0 7px 0; }
  .divider { width: 80%; height: 1px; background: linear-gradient(to right, transparent, #f59e0b, transparent); margin: 7px auto; }
  .watermark { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; opacity: 0.04; pointer-events: none; }
  .watermark img { width: 180px; height: 180px; object-fit: contain; }
</style>
</head>
<body>
<div class="cert">
  <div class="watermark"><img src="${logos.length > 0 ? logos[0].url : brainsLogo}"/></div>
  <div class="corner c-tl"></div><div class="corner c-tr"></div>
  <div class="corner c-bl"></div><div class="corner c-br"></div>
  <div style="display:flex;align-items:center;justify-content:center;gap:10px;margin-bottom:8px;position:relative;z-index:1">${logoHtml}</div>
  <div class="divider" style="position:relative;z-index:1"></div>
  <p style="font-size:10px;color:#6b7280;text-transform:uppercase;letter-spacing:3px;margin:4px 0;position:relative;z-index:1">${t("شهادة", "Certificate of")}</p>
  <p style="font-size:20px;font-weight:800;color:#b45309;margin:2px 0;position:relative;z-index:1">${certTypeLabel}</p>
  <div class="divider" style="position:relative;z-index:1"></div>
  <p style="font-size:11px;color:#6b7280;margin:4px 0;position:relative;z-index:1">${t("تُمنح هذه الشهادة إلى", "This Certificate is Awarded to")}</p>
  <p style="font-size:24px;font-weight:900;color:#1e293b;margin:3px 0;position:relative;z-index:1">${language === "ar" ? cert.recipientAr : (cert.recipientEn || cert.recipientAr)}</p>
  ${language === "ar" && cert.recipientEn ? `<p style="font-size:12px;color:#9ca3af;margin:0 0 4px;position:relative;z-index:1">${cert.recipientEn}</p>` : ""}
  <p style="font-size:11px;color:#6b7280;margin:4px 0;position:relative;z-index:1">${t("لإتمامه/ها بنجاح متطلبات", "For Successfully Completing")}</p>
  <p style="font-size:15px;font-weight:700;color:#374151;margin:2px 0;position:relative;z-index:1">${cert.courseOrEvent}</p>
  ${cert.description ? `<p style="font-size:11px;color:#6b7280;font-style:italic;margin:3px 0;position:relative;z-index:1">${cert.description}</p>` : ""}
  <div style="display:flex;align-items:center;justify-content:center;gap:24px;margin:6px 0;position:relative;z-index:1">
    ${cert.grade ? `<div style="text-align:center"><p style="font-size:9px;color:#9ca3af;margin:0 0 2px">${t("التقدير","Grade")}</p><p style="font-size:14px;font-weight:800;color:#b45309;margin:0">${cert.grade}</p></div>` : ""}
    ${cert.hours ? `<div style="text-align:center"><p style="font-size:9px;color:#9ca3af;margin:0 0 2px">${t("الساعات","Hours")}</p><p style="font-size:14px;font-weight:800;color:#b45309;margin:0">${cert.hours} ${t("ساعة","hrs")}</p></div>` : ""}
    <div style="text-align:center"><p style="font-size:9px;color:#9ca3af;margin:0 0 2px">${t("تاريخ الإصدار","Issue Date")}</p><p style="font-size:14px;font-weight:800;color:#b45309;margin:0">${issueDate}</p></div>
  </div>
  ${stamps.length > 0 ? `<div style="display:flex;align-items:center;justify-content:center;margin:4px 0;position:relative;z-index:1">${stampsHtml}</div>` : ""}
  <div class="divider" style="position:relative;z-index:1"></div>
  <div style="display:flex;align-items:flex-end;justify-content:space-around;width:90%;margin-top:8px;position:relative;z-index:1">${sigsHtml}</div>
  <p style="font-size:8px;color:#9ca3af;font-family:monospace;margin:8px 0 0;position:relative;z-index:1">${cert.certNumber}</p>
</div>
<script>window.onload=function(){setTimeout(function(){window.print();},300);};<\/script>
</body>
</html>`;

    const win = window.open("", "_blank", "width=1000,height=700");
    if (win) {
      win.document.write(printHtml);
      win.document.close();
    } else {
      toast.error(t("تعذّر فتح نافذة الطباعة. يُرجى السماح بالنوافذ المنبثقة.", "Popup blocked. Please allow popups."));
    }
  }, [certAssets, language, t]);

  const activeLogos = certAssets.filter(a => a.asset_type === "logo" && a.is_active);
  const activeSigs = certAssets.filter(a => a.asset_type === "signature" && a.is_active);
  const activeStamps = certAssets.filter(a => a.asset_type === "stamp" && a.is_active);

  return (
    <div className="space-y-6 animate-slide-in">
      <div className="page-header flex flex-col sm:flex-row sm:items-center gap-4">
        <div>
          <h1 className="section-title flex items-center gap-2">
            <Award className="w-6 h-6 text-amber-500" />
            {t("الشهادات الرقمية", "Digital Certificates")}
          </h1>
          <p className="section-subtitle">{t("إصدار وإدارة الشهادات الرقمية مع شعارات وتوقيعات وأختام مخصصة وتنزيل PDF", "Issue certificates with custom logos, signatures, stamps and PDF download")}</p>
        </div>
        <div className="flex gap-2 sm:ms-auto flex-wrap">
          {isOwner && certs.length > 0 && (
            <button onClick={() => {
              // Export all as CSV
              const headers = ["Certificate No.", "Recipient (AR)", "Recipient (EN)", "Course/Event", "Type", "Issue Date", "Grade", "Hours"];
              const rows = certs.map(c => [c.certNumber, c.recipientAr, c.recipientEn, c.courseOrEvent, c.type, c.issueDate, c.grade || "", c.hours || ""]);
              const csv = [headers, ...rows].map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n");
              const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
              const url = URL.createObjectURL(blob);
              const a = document.createElement("a");
              a.href = url; a.download = `BRAINS-Certificates-${new Date().toISOString().slice(0,10)}.csv`;
              a.click(); URL.revokeObjectURL(url);
              toast.success(t("تم تصدير جميع الشهادات كـ CSV", "All certificates exported as CSV"));
            }} className="btn-outline text-sm py-2 gap-1.5">
              <Archive className="w-4 h-4" />{t("تصدير الكل CSV", "Export All CSV")}
            </button>
          )}
          {isOwner && (
            <button onClick={() => { setActiveTab("assets"); }} className={`btn-outline text-sm py-2 gap-1.5 ${activeTab === "assets" ? "border-primary text-primary" : ""}`}>
              <ImageIcon className="w-4 h-4" />{t("إدارة الأصول", "Manage Assets")}
            </button>
          )}
          <button onClick={() => { setForm({ ...EMPTY_FORM }); setShowForm(true); }}
                  className="btn-primary gap-2 text-sm py-2">
            <Plus className="w-4 h-4" />{t("إصدار شهادة", "Issue Certificate")}
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-border pb-2">
        {[
          { key: "certs", ar: "الشهادات", en: "Certificates" },
          { key: "assets", ar: "الأصول (شعارات/توقيعات/أختام)", en: "Assets (Logos/Sigs/Stamps)" },
        ].map(tab => (
          <button key={tab.key} onClick={() => setActiveTab(tab.key as any)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${activeTab === tab.key ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground hover:bg-muted"}`}>
            {t(tab.ar, tab.en)}
            {tab.key === "assets" && certAssets.filter(a => a.is_active).length > 0 && (
              <span className="ms-1.5 badge bg-emerald-500/20 text-emerald-600 text-[10px]">{certAssets.filter(a => a.is_active).length}</span>
            )}
          </button>
        ))}
      </div>

      {activeTab === "assets" && isOwner && <AssetManager t={t} language={language} />}

      {activeTab === "certs" && (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { icon: Award, label: t("إجمالي الشهادات", "Total Certificates"), value: certs.length, color: "text-amber-500", bg: "bg-amber-500/10" },
              { icon: GraduationCap, label: t("شهادات دورات", "Course Certs"), value: certs.filter(c => c.type === "course").length, color: "text-blue-500", bg: "bg-blue-500/10" },
              { icon: Calendar, label: t("شهادات فعاليات", "Event Certs"), value: certs.filter(c => c.type === "event").length, color: "text-teal-500", bg: "bg-teal-500/10" },
              { icon: ImageIcon, label: t("أصول مفعّلة", "Active Assets"), value: certAssets.filter(a => a.is_active).length, color: "text-purple-500", bg: "bg-purple-500/10" },
            ].map(s => (
              <div key={s.label} className="stat-card">
                <div className={`w-11 h-11 rounded-xl ${s.bg} flex items-center justify-center mb-3`}><s.icon className={`w-5 h-5 ${s.color}`} /></div>
                <p className="text-2xl font-bold text-foreground">{s.value}</p>
                <p className="text-xs text-muted-foreground">{s.label}</p>
              </div>
            ))}
          </div>

          <div className="relative max-w-md">
            <Search className="absolute start-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input type="text" placeholder={t("بحث بالاسم أو رقم الشهادة...", "Search by name or number...")}
                   value={search} onChange={e => setSearch(e.target.value)} className="form-input ps-9 py-2.5 text-sm" />
          </div>

          <div className="space-y-3">
            {filtered.map(cert => {
              const config = TYPE_CONFIG[cert.type];
              return (
                <div key={cert.id} className="rounded-2xl border border-border bg-card overflow-hidden hover:shadow-md transition-all group">
                  <div className="flex items-stretch">
                    <div className={`w-2 shrink-0 bg-gradient-to-b ${config.color}`} />
                    <div className="flex-1 p-4 flex items-center gap-4">
                      <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${config.color} flex items-center justify-center shrink-0`}>
                        <config.icon className="w-6 h-6 text-white" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start gap-2 flex-wrap">
                          <div>
                            <h3 className="font-semibold text-foreground text-sm">{language === "ar" ? cert.recipientAr : cert.recipientEn}</h3>
                            <p className="text-xs text-muted-foreground">{cert.courseOrEvent}</p>
                          </div>
                          <span className={`badge text-[10px] bg-gradient-to-r ${config.color} text-white ms-auto`}>{t(config.ar, config.en)}</span>
                        </div>
                        <div className="flex flex-wrap items-center gap-2 mt-1.5">
                          <span className="badge bg-muted text-muted-foreground text-[10px] font-mono">{cert.certNumber}</span>
                          <span className="badge bg-muted text-muted-foreground text-[10px]">{new Date(cert.issueDate).toLocaleDateString(language === "ar" ? "ar-BH" : "en-BH")}</span>
                          {cert.grade && <span className="badge bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 text-[10px]">{cert.grade}</span>}
                          {cert.hours ? <span className="badge bg-muted text-muted-foreground text-[10px]">{cert.hours} {t("ساعة", "hrs")}</span> : null}
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-col gap-1 p-2 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => handleDownloadPDF(cert)}
                              className="w-8 h-8 rounded-xl bg-blue-500/10 text-blue-600 flex items-center justify-center hover:bg-blue-500/20"
                              title={t("تنزيل PDF", "Download PDF")}>
                        <FileDown className="w-3.5 h-3.5" />
                      </button>
                      <button onClick={() => setPreviewCert(cert)} className="w-8 h-8 rounded-xl bg-primary/10 text-primary flex items-center justify-center hover:bg-primary/20">
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                      <button onClick={() => handleShare(cert)} className="w-8 h-8 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center hover:bg-emerald-500/20">
                        <Share2 className="w-3.5 h-3.5" />
                      </button>
                      <button onClick={() => handleDelete(cert.id)} className="w-8 h-8 rounded-xl bg-red-500/10 text-red-500 flex items-center justify-center hover:bg-red-500/20">
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
            {filtered.length === 0 && (
              <div className="text-center py-16 text-muted-foreground">
                <Award className="w-16 h-16 mx-auto mb-4 opacity-20" />
                <p className="text-sm">{t("لا توجد شهادات", "No certificates found")}</p>
              </div>
            )}
          </div>
        </>
      )}

      {/* Certificate Preview Modal */}
      {previewCert && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-card rounded-2xl border border-border w-full max-w-2xl shadow-2xl my-4 animate-slide-in">
            <div className="flex items-center justify-between p-4 border-b border-border print:hidden">
              <h3 className="font-bold text-foreground">{t("معاينة الشهادة", "Certificate Preview")}</h3>
              <div className="flex gap-2">
                <button onClick={() => handleDownloadPDF(previewCert)} className="btn-primary text-sm py-2 gap-1.5">
                  <FileDown className="w-3.5 h-3.5" />{t("تنزيل PDF", "Download PDF")}
                </button>
                <button onClick={handlePrint} className="btn-outline text-sm py-2 gap-1"><Printer className="w-3.5 h-3.5" />{t("طباعة", "Print")}</button>
                <button onClick={() => handleShare(previewCert)} className="btn-outline text-sm py-2 gap-1"><Share2 className="w-3.5 h-3.5" />{t("مشاركة", "Share")}</button>
                <button onClick={() => setPreviewCert(null)}><X className="w-4 h-4 text-muted-foreground" /></button>
              </div>
            </div>

            <div ref={certRef} className="p-6">
              <div className="rounded-2xl overflow-hidden border-4 border-double border-amber-400/50 relative"
                   style={{ background: "linear-gradient(135deg, #fefce8 0%, #fff7ed 30%, #fefce8 70%, #fffbeb 100%)", minHeight: "420px" }}>
                <div className="absolute inset-0 flex items-center justify-center opacity-5 pointer-events-none">
                  <img src={activeLogos.length > 0 ? activeLogos[0].url : brainsLogo} alt="" className="w-48 h-48 object-contain" />
                </div>
                <div className="absolute top-4 start-4 w-10 h-10 border-t-4 border-s-4 border-amber-500 rounded-tl-xl" />
                <div className="absolute top-4 end-4 w-10 h-10 border-t-4 border-e-4 border-amber-500 rounded-tr-xl" />
                <div className="absolute bottom-4 start-4 w-10 h-10 border-b-4 border-s-4 border-amber-500 rounded-bl-xl" />
                <div className="absolute bottom-4 end-4 w-10 h-10 border-b-4 border-e-4 border-amber-500 rounded-br-xl" />

                <div className="relative z-10 p-8 text-center">
                  <div className="flex items-center justify-center gap-3 mb-4">
                    {activeLogos.length > 0 ? (
                      activeLogos.map(logo => (
                        <img key={logo.id} src={logo.url} alt={logo.name}
                          className="h-14 w-auto object-contain bg-white p-1 rounded-lg shadow-md" />
                      ))
                    ) : (
                      <>
                        <img src={brainsLogo} alt="BRAINS" className="w-14 h-14 rounded-xl object-contain bg-white p-1 shadow-md" />
                        <div className="text-start">
                          <p className="text-xl font-extrabold text-gray-800 leading-none">BRAINS</p>
                          <p className="text-xs text-gray-500">الجمعية البحرينية للباحثين والمخترعين</p>
                          <p className="text-[10px] text-gray-400">Bahrain Researchers And Inventors Society</p>
                        </div>
                      </>
                    )}
                  </div>

                  <div className="w-full h-px bg-gradient-to-r from-transparent via-amber-400 to-transparent my-3" />

                  <p className="text-sm text-gray-500 uppercase tracking-widest mb-2">{t("شهادة", "Certificate of")}</p>
                  <h2 className="text-2xl font-bold text-amber-700 mb-1">
                    {previewCert.type === "course" ? t("إتمام الدورة", "Course Completion")
                      : previewCert.type === "event" ? t("مشاركة في الفعالية", "Event Participation")
                      : previewCert.type === "achievement" ? t("إنجاز متميز", "Distinguished Achievement")
                      : t("مشاركة", "Participation")}
                  </h2>

                  <div className="w-full h-px bg-gradient-to-r from-transparent via-amber-400 to-transparent my-3" />

                  <p className="text-sm text-gray-500 mb-2">{t("تُمنح هذه الشهادة إلى", "This Certificate is Awarded to")}</p>
                  <h3 className="text-2xl font-bold text-gray-800 mb-1">
                    {language === "ar" ? previewCert.recipientAr : previewCert.recipientEn}
                  </h3>
                  {language === "ar" && previewCert.recipientEn && (
                    <p className="text-sm text-gray-500 mb-3">{previewCert.recipientEn}</p>
                  )}

                  <p className="text-sm text-gray-600 mb-1">{t("لإتمامه/ها بنجاح متطلبات", "For Successfully Completing")}</p>
                  <p className="text-lg font-semibold text-gray-800 mb-1">{previewCert.courseOrEvent}</p>

                  {previewCert.description && (
                    <p className="text-sm text-gray-500 italic mb-3">{previewCert.description}</p>
                  )}

                  <div className="flex items-center justify-center gap-6 my-4">
                    {previewCert.grade && (
                      <div className="text-center">
                        <p className="text-xs text-gray-400">{t("التقدير", "Grade")}</p>
                        <p className="text-base font-bold text-amber-700">{previewCert.grade}</p>
                      </div>
                    )}
                    {previewCert.hours ? (
                      <div className="text-center">
                        <p className="text-xs text-gray-400">{t("الساعات", "Hours")}</p>
                        <p className="text-base font-bold text-amber-700">{previewCert.hours} {t("ساعة", "hrs")}</p>
                      </div>
                    ) : null}
                    <div className="text-center">
                      <p className="text-xs text-gray-400">{t("تاريخ الإصدار", "Issue Date")}</p>
                      <p className="text-base font-bold text-amber-700">
                        {new Date(previewCert.issueDate).toLocaleDateString(language === "ar" ? "ar-BH" : "en-BH", { year: "numeric", month: "long", day: "numeric" })}
                      </p>
                    </div>
                  </div>

                  {activeStamps.length > 0 && (
                    <div className="flex items-center justify-center gap-3 my-2">
                      {activeStamps.map(stamp => (
                        <img key={stamp.id} src={stamp.url} alt={stamp.name} className="w-16 h-16 object-contain opacity-80" />
                      ))}
                    </div>
                  )}

                  <div className="w-full h-px bg-gradient-to-r from-transparent via-amber-400 to-transparent my-3" />

                  <div className="flex items-end justify-around mt-4 gap-4">
                    {activeSigs.length > 0 ? (
                      activeSigs.map(sig => (
                        <div key={sig.id} className="text-center">
                          <img src={sig.url} alt={sig.name} className="h-12 w-auto object-contain mx-auto mb-1" />
                          <div className="w-28 h-px bg-gray-400 mb-1 mx-auto" />
                          <p className="text-xs text-gray-600 font-semibold">{sig.name}</p>
                          {sig.position && <p className="text-[10px] text-gray-400">{sig.position}</p>}
                        </div>
                      ))
                    ) : (
                      <>
                        <div className="text-start">
                          {previewCert.instructorOrSpeaker && (
                            <>
                              <div className="w-28 h-px bg-gray-400 mb-1" />
                              <p className="text-xs text-gray-600 font-semibold">{previewCert.instructorOrSpeaker}</p>
                              <p className="text-[10px] text-gray-400">{t("المدرب / المنظم", "Instructor / Organizer")}</p>
                            </>
                          )}
                        </div>
                        <div className="text-end">
                          <div className="w-28 h-px bg-gray-400 mb-1 ms-auto" />
                          <p className="text-xs text-gray-600 font-semibold">{t("رئيسة الجمعية", "Society President")}</p>
                          <p className="text-[10px] text-gray-400">BRAINS</p>
                        </div>
                      </>
                    )}
                  </div>

                  <p className="text-center text-[10px] text-gray-400 font-mono mt-4">{previewCert.certNumber}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Issue Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-card rounded-2xl border border-border p-6 w-full max-w-lg shadow-2xl my-4 animate-slide-in">
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-bold text-foreground text-lg">{t("إصدار شهادة جديدة", "Issue New Certificate")}</h3>
              <button onClick={() => setShowForm(false)}><X className="w-4 h-4 text-muted-foreground" /></button>
            </div>
            <div className="space-y-3 max-h-[65vh] overflow-y-auto">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1 text-foreground">{t("اسم المستفيد (عربي)", "Recipient (Arabic)")} *</label>
                  <input dir="rtl" type="text" value={form.recipientAr || ""} onChange={e => setForm(f => ({ ...f, recipientAr: e.target.value }))} className="form-input text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1 text-foreground">{t("اسم المستفيد (إنجليزي)", "Recipient (English)")}</label>
                  <input dir="ltr" type="text" value={form.recipientEn || ""} onChange={e => setForm(f => ({ ...f, recipientEn: e.target.value }))} className="form-input text-sm" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1 text-foreground">{t("نوع الشهادة", "Certificate Type")}</label>
                <select value={form.type || "course"} onChange={e => setForm(f => ({ ...f, type: e.target.value as any }))} className="form-input text-sm">
                  {Object.entries(TYPE_CONFIG).map(([k, v]) => <option key={k} value={k}>{t(v.ar, v.en)}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1 text-foreground">{t("الدورة / الفعالية", "Course / Event")} *</label>
                <input type="text" value={form.courseOrEvent || ""} onChange={e => setForm(f => ({ ...f, courseOrEvent: e.target.value }))} className="form-input text-sm" list="course-options" />
                <datalist id="course-options">
                  {courseOptions.map(c => <option key={c.name} value={c.name} />)}
                </datalist>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1 text-foreground">{t("تاريخ الإصدار", "Issue Date")}</label>
                  <input type="date" value={form.issueDate || ""} onChange={e => setForm(f => ({ ...f, issueDate: e.target.value }))} className="form-input text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1 text-foreground">{t("تاريخ الانتهاء (اختياري)", "Expiry (Optional)")}</label>
                  <input type="date" value={form.expiryDate || ""} onChange={e => setForm(f => ({ ...f, expiryDate: e.target.value }))} className="form-input text-sm" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1 text-foreground">{t("التقدير", "Grade")}</label>
                  <select value={form.grade || ""} onChange={e => setForm(f => ({ ...f, grade: e.target.value }))} className="form-input text-sm">
                    <option value="">{t("-- اختر --", "-- Select --")}</option>
                    {[t("ممتاز", "Excellent"), t("جيد جداً", "Very Good"), t("جيد", "Good"), t("مشاركة فعّالة", "Active Participation"), t("مشاركة", "Participation")].map(g => <option key={g} value={g}>{g}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1 text-foreground">{t("الساعات التدريبية", "Training Hours")}</label>
                  <input type="number" value={form.hours || ""} onChange={e => setForm(f => ({ ...f, hours: Number(e.target.value) }))} className="form-input text-sm" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1 text-foreground">{t("المدرب / المنظم", "Instructor / Organizer")}</label>
                <input type="text" value={form.instructorOrSpeaker || ""} onChange={e => setForm(f => ({ ...f, instructorOrSpeaker: e.target.value }))} className="form-input text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1 text-foreground">{t("ملاحظة إضافية", "Additional Note")}</label>
                <textarea value={form.description || ""} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} className="form-input resize-none h-16 text-sm" />
              </div>
              {certAssets.filter(a => a.is_active).length > 0 && (
                <div className="rounded-xl bg-emerald-500/5 border border-emerald-500/20 p-3">
                  <p className="text-xs font-semibold text-emerald-700 mb-2">{t("الأصول المفعّلة في الشهادة:", "Active assets in certificate:")}</p>
                  <div className="flex flex-wrap gap-2">
                    {certAssets.filter(a => a.is_active).map(a => (
                      <span key={a.id} className="badge bg-emerald-500/10 text-emerald-600 text-[10px]">
                        ✓ {a.name} ({t(a.asset_type === "logo" ? "شعار" : a.asset_type === "signature" ? "توقيع" : "ختم", a.asset_type)})
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
            <div className="flex gap-3 mt-5">
              <button onClick={() => setShowForm(false)} className="btn-outline flex-1">{t("إلغاء", "Cancel")}</button>
              <button onClick={handleSave} className="btn-primary flex-1 gap-2"><Award className="w-4 h-4" />{t("إصدار الشهادة", "Issue Certificate")}</button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @media print {
          body * { visibility: hidden; }
          .print\\:hidden { display: none !important; }
        }
      `}</style>
    </div>
  );
}
