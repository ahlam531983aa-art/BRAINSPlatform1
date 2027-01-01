import { useState, useEffect } from "react";
import { Search, Plus, Star, Users, GraduationCap, BookOpen, Edit, Trash2, X, Check, Upload, Image, ClipboardList, RefreshCw, Wifi, WifiOff } from "lucide-react";
import { useApp } from "@/contexts/AppContext";
import { Link } from "react-router-dom";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_ANON_KEY);

interface CourseItem {
  id: string;
  title_ar: string;
  title_en?: string;
  description_ar?: string;
  category?: string;
  instructor?: string;
  level: "beginner" | "intermediate" | "advanced";
  course_type: "online" | "offline" | "hybrid";
  status: "active" | "upcoming" | "completed" | "cancelled";
  start_date?: string;
  end_date?: string;
  duration_hours?: number;
  capacity: number;
  enrolled: number;
  fee: number;
  image_url?: string;
  created_at?: string;
}

const LEVEL_CONFIG = {
  beginner: { ar: "مبتدئ", en: "Beginner", color: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400" },
  intermediate: { ar: "متوسط", en: "Intermediate", color: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400" },
  advanced: { ar: "متقدم", en: "Advanced", color: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400" },
};
const TYPE_CONFIG = {
  online: { ar: "أونلاين", en: "Online", color: "text-cyan-600 dark:text-cyan-400" },
  offline: { ar: "حضوري", en: "In-Person", color: "text-amber-600 dark:text-amber-400" },
  hybrid: { ar: "هجين", en: "Hybrid", color: "text-purple-600 dark:text-purple-400" },
};
const STATUS_CONFIG = {
  active: { ar: "نشطة", en: "Active", cls: "status-active" },
  upcoming: { ar: "قادمة", en: "Upcoming", cls: "status-review" },
  completed: { ar: "مكتملة", en: "Completed", cls: "status-inactive" },
  cancelled: { ar: "ملغاة", en: "Cancelled", cls: "status-inactive" },
};

const EMPTY_FORM: Partial<CourseItem> = {
  title_ar: "", title_en: "", description_ar: "", category: "",
  instructor: "", course_type: "online", level: "beginner", status: "upcoming",
  start_date: "", end_date: "", duration_hours: 20, capacity: 50, enrolled: 0, fee: 0,
};

export default function Courses() {
  const { t, language } = useApp();
  const [courses, setCourses] = useState<CourseItem[]>([]);
  const [dbConnected, setDbConnected] = useState<boolean | null>(null);
  const [syncing, setSyncing] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [search, setSearch] = useState("");
  const [filterLevel, setFilterLevel] = useState("all");
  const [filterType, setFilterType] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");
  const [showForm, setShowForm] = useState(false);
  const [editItem, setEditItem] = useState<CourseItem | null>(null);
  const [form, setForm] = useState<Partial<CourseItem>>(EMPTY_FORM);

  useEffect(() => { loadFromDB(); }, []);

  const loadFromDB = async () => {
    setSyncing(true);
    try {
      const { data, error } = await supabase
        .from("courses")
        .select("*")
        .order("created_at", { ascending: false });
      if (!error && data) {
        setDbConnected(true);
        setCourses(data as CourseItem[]);
      } else {
        setDbConnected(false);
      }
    } catch { setDbConnected(false); }
    finally { setSyncing(false); }
  };

  const filtered = courses.filter(c => {
    const title = language === "ar" ? c.title_ar : (c.title_en || c.title_ar);
    return (
      (title.toLowerCase().includes(search.toLowerCase()) ||
       (c.instructor || "").toLowerCase().includes(search.toLowerCase()) ||
       (c.category || "").toLowerCase().includes(search.toLowerCase())) &&
      (filterLevel === "all" || c.level === filterLevel) &&
      (filterType === "all" || c.course_type === filterType) &&
      (filterStatus === "all" || c.status === filterStatus)
    );
  });

  const stats = {
    total: courses.length,
    active: courses.filter(c => c.status === "active").length,
    enrolled: courses.reduce((a, c) => a + (c.enrolled || 0), 0),
    full: courses.filter(c => (c.enrolled || 0) >= c.capacity).length,
  };

  const openAdd = () => { setEditItem(null); setForm({ ...EMPTY_FORM }); setShowForm(true); };
  const openEdit = (c: CourseItem) => { setEditItem(c); setForm({ ...c }); setShowForm(true); };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const path = `courses/${Date.now()}.${file.name.split(".").pop()}`;
      const { error } = await supabase.storage.from("brains-files").upload(path, file);
      if (!error) {
        const { data } = supabase.storage.from("brains-files").getPublicUrl(path);
        setForm(f => ({ ...f, image_url: data.publicUrl }));
      }
    } finally { setUploading(false); }
  };

  const handleSave = async () => {
    if (!form.title_ar?.trim()) return;
    setSyncing(true);
    const payload = {
      title_ar: form.title_ar || "",
      title_en: form.title_en || null,
      description_ar: form.description_ar || null,
      category: form.category || null,
      instructor: form.instructor || null,
      level: form.level || "beginner",
      course_type: form.course_type || "online",
      status: form.status || "upcoming",
      start_date: form.start_date || null,
      end_date: form.end_date || null,
      duration_hours: form.duration_hours || 20,
      capacity: form.capacity || 50,
      enrolled: form.enrolled || 0,
      fee: form.fee || 0,
      image_url: form.image_url || null,
    };

    if (editItem) {
      const { data, error } = await supabase.from("courses").update(payload).eq("id", editItem.id).select().single();
      if (!error && data) setCourses(prev => prev.map(c => c.id === editItem.id ? data as CourseItem : c));
    } else {
      const { data, error } = await supabase.from("courses").insert(payload).select().single();
      if (!error && data) setCourses(prev => [data as CourseItem, ...prev]);
    }
    setShowForm(false);
    setSyncing(false);
  };

  const handleDelete = async (id: string) => {
    if (!confirm(t("حذف هذه الدورة؟", "Delete this course?"))) return;
    await supabase.from("courses").delete().eq("id", id);
    setCourses(prev => prev.filter(c => c.id !== id));
  };

  const updateEnrolled = async (id: string, delta: number) => {
    const course = courses.find(c => c.id === id);
    if (!course) return;
    const newEnrolled = Math.max(0, Math.min(course.capacity, (course.enrolled || 0) + delta));
    await supabase.from("courses").update({ enrolled: newEnrolled }).eq("id", id);
    setCourses(prev => prev.map(c => c.id === id ? { ...c, enrolled: newEnrolled } : c));
  };

  return (
    <div className="space-y-6 animate-slide-in">
      <div className="page-header flex flex-col sm:flex-row sm:items-center gap-4">
        <div>
          <h1 className="section-title flex items-center gap-2">
            <GraduationCap className="w-6 h-6 text-primary" />{t("الدورات التدريبية", "Training Courses")}
          </h1>
          <p className="section-subtitle flex items-center gap-2 text-sm">
            {dbConnected === true ? (
              <><Wifi className="w-3.5 h-3.5 text-emerald-500" /><span className="text-emerald-600 dark:text-emerald-400">{t("متصل بـ Supabase • تزامن حي", "Connected to Supabase • Live sync")}</span></>
            ) : dbConnected === false ? (
              <><WifiOff className="w-3.5 h-3.5 text-amber-500" /><span className="text-amber-600">{t("وضع محلي", "Local Mode")}</span></>
            ) : (
              <><RefreshCw className="w-3.5 h-3.5 animate-spin" />{t("جاري الاتصال...", "Connecting...")}</>
            )}
          </p>
        </div>
        <div className="flex gap-2 sm:ms-auto">
          <button onClick={loadFromDB} disabled={syncing} className="btn-outline gap-1 text-sm py-2">
            <RefreshCw className={`w-4 h-4 ${syncing ? "animate-spin" : ""}`} />{t("مزامنة", "Sync")}
          </button>
          <button onClick={openAdd} className="btn-primary gap-2 text-sm py-2">
            <Plus className="w-4 h-4" />{t("دورة جديدة", "New Course")}
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { icon: GraduationCap, label: t("إجمالي الدورات", "Total Courses"), value: stats.total, color: "text-blue-500", bg: "bg-blue-500/10" },
          { icon: BookOpen, label: t("نشطة", "Active"), value: stats.active, color: "text-emerald-500", bg: "bg-emerald-500/10" },
          { icon: Users, label: t("المتدربون الكلي", "Total Enrolled"), value: stats.enrolled, color: "text-purple-500", bg: "bg-purple-500/10" },
          { icon: Star, label: t("دورات ممتلئة", "Full Courses"), value: stats.full, color: "text-red-500", bg: "bg-red-500/10" },
        ].map(s => (
          <div key={s.label} className="stat-card">
            <div className={`w-11 h-11 rounded-xl ${s.bg} flex items-center justify-center mb-3`}><s.icon className={`w-5 h-5 ${s.color}`} /></div>
            <p className="text-2xl font-bold text-foreground">{s.value}</p>
            <p className="text-xs text-muted-foreground">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute start-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input type="text" placeholder={t("بحث في الدورات...", "Search courses...")}
                 value={search} onChange={e => setSearch(e.target.value)} className="form-input ps-9 py-2.5 text-sm" />
        </div>
        <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} className="form-input py-2.5 text-sm w-full sm:w-32">
          <option value="all">{t("جميع الحالات", "All Status")}</option>
          {Object.entries(STATUS_CONFIG).map(([k, v]) => <option key={k} value={k}>{t(v.ar, v.en)}</option>)}
        </select>
        <select value={filterLevel} onChange={e => setFilterLevel(e.target.value)} className="form-input py-2.5 text-sm w-full sm:w-32">
          <option value="all">{t("جميع المستويات", "All Levels")}</option>
          {Object.entries(LEVEL_CONFIG).map(([k, v]) => <option key={k} value={k}>{t(v.ar, v.en)}</option>)}
        </select>
        <select value={filterType} onChange={e => setFilterType(e.target.value)} className="form-input py-2.5 text-sm w-full sm:w-32">
          <option value="all">{t("جميع الأنواع", "All Types")}</option>
          {Object.entries(TYPE_CONFIG).map(([k, v]) => <option key={k} value={k}>{t(v.ar, v.en)}</option>)}
        </select>
      </div>

      {/* Course Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {filtered.map(course => {
          const level = LEVEL_CONFIG[course.level] || LEVEL_CONFIG.beginner;
          const type = TYPE_CONFIG[course.course_type] || TYPE_CONFIG.online;
          const status = STATUS_CONFIG[course.status] || STATUS_CONFIG.upcoming;
          const occupancy = course.capacity > 0 ? Math.round(((course.enrolled || 0) / course.capacity) * 100) : 0;
          const isFull = (course.enrolled || 0) >= course.capacity;
          return (
            <div key={course.id} className="rounded-2xl border border-border bg-card overflow-hidden card-hover group">
              {course.image_url && (
                <div className="h-44 overflow-hidden relative">
                  <img src={course.image_url} alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                  <div className="absolute top-2 start-2"><span className={`badge text-xs ${status.cls}`}>{t(status.ar, status.en)}</span></div>
                  {isFull && <div className="absolute top-2 end-2"><span className="badge bg-red-500/90 text-white text-xs">🔴 {t("ممتلئة", "Full")}</span></div>}
                  <div className="absolute bottom-2 end-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => openEdit(course)} className="w-7 h-7 rounded-lg bg-white/90 text-gray-700 flex items-center justify-center hover:bg-white"><Edit className="w-3.5 h-3.5" /></button>
                    <button onClick={() => handleDelete(course.id)} className="w-7 h-7 rounded-lg bg-red-500/90 text-white flex items-center justify-center hover:bg-red-500"><Trash2 className="w-3.5 h-3.5" /></button>
                  </div>
                </div>
              )}
              <div className="p-4">
                {!course.image_url && (
                  <div className="flex items-center justify-between mb-2">
                    <span className={`badge text-xs ${status.cls}`}>{t(status.ar, status.en)}</span>
                    <div className="flex gap-1">
                      <button onClick={() => openEdit(course)} className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-primary"><Edit className="w-3.5 h-3.5" /></button>
                      <button onClick={() => handleDelete(course.id)} className="p-1.5 rounded-lg hover:bg-red-500/10 text-muted-foreground hover:text-red-500"><Trash2 className="w-3.5 h-3.5" /></button>
                    </div>
                  </div>
                )}
                <div className="flex items-start justify-between gap-2 mb-2">
                  <h3 className="font-semibold text-foreground text-sm leading-snug flex-1">
                    {language === "ar" ? course.title_ar : (course.title_en || course.title_ar)}
                  </h3>
                  <span className={`badge text-xs ${level.color} shrink-0`}>{t(level.ar, level.en)}</span>
                </div>
                {course.instructor && (
                  <p className="text-xs text-muted-foreground mb-2">
                    {course.instructor} · <span className={`font-medium ${type.color}`}>{t(type.ar, type.en)}</span>
                  </p>
                )}
                {course.description_ar && (
                  <p className="text-xs text-muted-foreground mb-3 line-clamp-2 leading-relaxed">{course.description_ar}</p>
                )}

                {/* Seat Progress */}
                <div className="mb-3">
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-muted-foreground">{t("المقاعد", "Seats")}: {course.enrolled || 0}/{course.capacity}</span>
                    <span className={`font-semibold ${isFull ? "text-red-500" : occupancy >= 80 ? "text-amber-500" : "text-emerald-500"}`}>{occupancy}%</span>
                  </div>
                  <div className="w-full bg-muted rounded-full h-2">
                    <div className={`h-2 rounded-full transition-all ${isFull ? "bg-red-500" : occupancy >= 80 ? "bg-amber-500" : "bg-emerald-500"}`}
                         style={{ width: `${Math.min(occupancy, 100)}%` }} />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 mb-3 text-center">
                  <div className="bg-muted/50 rounded-lg p-1.5">
                    <p className="text-xs font-semibold text-foreground">{course.duration_hours || "—"}</p>
                    <p className="text-[10px] text-muted-foreground">{t("ساعة", "Hours")}</p>
                  </div>
                  <div className="bg-muted/50 rounded-lg p-1.5">
                    <p className="text-xs font-semibold text-foreground">{course.enrolled || 0}</p>
                    <p className="text-[10px] text-muted-foreground">{t("متدرب", "Enrolled")}</p>
                  </div>
                  <div className="bg-muted/50 rounded-lg p-1.5">
                    <p className={`text-xs font-bold ${course.fee === 0 ? "text-emerald-600" : "text-primary"}`}>
                      {course.fee === 0 ? t("مجاني", "Free") : `${course.fee} ${t("د.ب", "BHD")}`}
                    </p>
                    <p className="text-[10px] text-muted-foreground">{t("الرسوم", "Fee")}</p>
                  </div>
                </div>

                <div className="flex gap-2">
                  <Link to={`/course-registration?course=${course.id}`}
                        className="btn-primary flex-1 py-1.5 text-xs gap-1 flex items-center justify-center">
                    <ClipboardList className="w-3 h-3" />{isFull ? t("قائمة انتظار", "Waitlist") : t("تسجيل", "Register")}
                  </Link>
                  <button onClick={() => openEdit(course)} className="btn-outline py-1.5 text-xs px-3"><Edit className="w-3 h-3" /></button>
                  <button onClick={() => handleDelete(course.id)} className="px-2 py-1.5 rounded-xl border border-red-500/30 text-red-500 hover:bg-red-500/10 text-xs transition-colors">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {filtered.length === 0 && !syncing && (
        <div className="text-center py-16 text-muted-foreground">
          <GraduationCap className="w-12 h-12 mx-auto mb-3 opacity-20" />
          <p>{t("لا توجد دورات", "No courses found")}</p>
          <p className="text-xs mt-1">{t("أضف دورة جديدة أو تحقق من الاتصال بقاعدة البيانات", "Add a new course or check database connection")}</p>
        </div>
      )}

      {syncing && courses.length === 0 && (
        <div className="text-center py-16">
          <RefreshCw className="w-8 h-8 mx-auto mb-3 text-primary animate-spin" />
          <p className="text-muted-foreground text-sm">{t("جاري تحميل الدورات...", "Loading courses...")}</p>
        </div>
      )}

      {/* Add/Edit Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-card rounded-2xl border border-border p-6 w-full max-w-lg shadow-2xl my-4 animate-slide-in">
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-bold text-foreground text-lg">{editItem ? t("تعديل الدورة", "Edit Course") : t("دورة جديدة", "New Course")}</h3>
              <button onClick={() => setShowForm(false)}><X className="w-4 h-4 text-muted-foreground" /></button>
            </div>
            <div className="space-y-3 max-h-[65vh] overflow-y-auto pe-1">
              {/* Image Upload */}
              <div className="h-32 rounded-xl bg-muted overflow-hidden relative flex items-center justify-center">
                {form.image_url ? (
                  <img src={form.image_url} alt="" className="w-full h-full object-cover" />
                ) : (
                  <Image className="w-8 h-8 text-muted-foreground" />
                )}
                <label className="absolute bottom-2 end-2 btn-primary text-xs py-1.5 cursor-pointer gap-1 flex items-center">
                  <Upload className="w-3.5 h-3.5" />{uploading ? t("جاري...", "...") : t("رفع صورة", "Upload")}
                  <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} disabled={uploading} />
                </label>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1 text-foreground">{t("العنوان بالعربية", "Arabic Title")} *</label>
                  <input dir="rtl" type="text" value={form.title_ar || ""} onChange={e => setForm(f => ({ ...f, title_ar: e.target.value }))} className="form-input text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1 text-foreground">{t("العنوان بالإنجليزية", "English Title")}</label>
                  <input dir="ltr" type="text" value={form.title_en || ""} onChange={e => setForm(f => ({ ...f, title_en: e.target.value }))} className="form-input text-sm" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1 text-foreground">{t("المدرب", "Instructor")}</label>
                  <input type="text" value={form.instructor || ""} onChange={e => setForm(f => ({ ...f, instructor: e.target.value }))} className="form-input text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1 text-foreground">{t("التصنيف", "Category")}</label>
                  <input type="text" value={form.category || ""} onChange={e => setForm(f => ({ ...f, category: e.target.value }))} className="form-input text-sm" />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1 text-foreground">{t("النوع", "Type")}</label>
                  <select value={form.course_type || "online"} onChange={e => setForm(f => ({ ...f, course_type: e.target.value as any }))} className="form-input text-sm">
                    {Object.entries(TYPE_CONFIG).map(([k, v]) => <option key={k} value={k}>{t(v.ar, v.en)}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1 text-foreground">{t("المستوى", "Level")}</label>
                  <select value={form.level || "beginner"} onChange={e => setForm(f => ({ ...f, level: e.target.value as any }))} className="form-input text-sm">
                    {Object.entries(LEVEL_CONFIG).map(([k, v]) => <option key={k} value={k}>{t(v.ar, v.en)}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1 text-foreground">{t("الحالة", "Status")}</label>
                  <select value={form.status || "upcoming"} onChange={e => setForm(f => ({ ...f, status: e.target.value as any }))} className="form-input text-sm">
                    {Object.entries(STATUS_CONFIG).map(([k, v]) => <option key={k} value={k}>{t(v.ar, v.en)}</option>)}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1 text-foreground">{t("ساعات التدريب", "Hours")}</label>
                  <input type="number" value={form.duration_hours || 20} onChange={e => setForm(f => ({ ...f, duration_hours: Number(e.target.value) }))} className="form-input text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1 text-foreground">{t("السعة", "Capacity")}</label>
                  <input type="number" value={form.capacity || 50} onChange={e => setForm(f => ({ ...f, capacity: Number(e.target.value) }))} className="form-input text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1 text-foreground">{t("الرسوم (د.ب)", "Fee (BHD)")}</label>
                  <input type="number" value={form.fee || 0} onChange={e => setForm(f => ({ ...f, fee: Number(e.target.value) }))} className="form-input text-sm" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1 text-foreground">{t("تاريخ البداية", "Start Date")}</label>
                  <input type="date" value={form.start_date || ""} onChange={e => setForm(f => ({ ...f, start_date: e.target.value }))} className="form-input text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1 text-foreground">{t("تاريخ النهاية", "End Date")}</label>
                  <input type="date" value={form.end_date || ""} onChange={e => setForm(f => ({ ...f, end_date: e.target.value }))} className="form-input text-sm" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1 text-foreground">{t("وصف الدورة", "Description")}</label>
                <textarea value={form.description_ar || ""} onChange={e => setForm(f => ({ ...f, description_ar: e.target.value }))} className="form-input resize-none h-20 text-sm" />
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
