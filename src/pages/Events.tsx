import { useState, useEffect } from "react";
import { Search, Plus, Calendar, MapPin, Users, Edit, Trash2, X, Check, Upload, Image, DollarSign, RefreshCw, Database, Wifi, WifiOff, Link as LinkIcon } from "lucide-react";
import { Link } from "react-router-dom";
import { useApp } from "@/contexts/AppContext";
import { EVENT_TYPES, STORAGE_KEYS } from "@/constants";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_ANON_KEY);

interface EventItem {
  id: string;
  titleAr: string;
  titleEn: string;
  type: string;
  status: "upcoming" | "ongoing" | "completed" | "cancelled";
  date: string;
  endDate: string;
  time?: string;
  location: string;
  capacity: number;
  registered: number;
  fee: number;
  description: string;
  imageUrl?: string;
  tags: string[];
  organizer?: string;
  speaker?: string;
  dbId?: string; // Supabase UUID
}

const STATUS_CONFIG: Record<string, { ar: string; en: string; cls: string }> = {
  upcoming: { ar: "قادمة", en: "Upcoming", cls: "status-review" },
  ongoing: { ar: "جارية", en: "Ongoing", cls: "status-active" },
  completed: { ar: "منتهية", en: "Completed", cls: "status-inactive" },
  cancelled: { ar: "ملغاة", en: "Cancelled", cls: "status-inactive" },
};

const INITIAL_EVENTS: EventItem[] = [];

function localToDb(e: EventItem) {
  return {
    title_ar: e.titleAr,
    title_en: e.titleEn || null,
    description_ar: e.description || null,
    event_type: e.type,
    status: e.status,
    date: e.date || null,
    end_date: e.endDate || null,
    time: e.time || null,
    location: e.location || null,
    capacity: e.capacity,
    registered: e.registered,
    fee: e.fee,
    image_url: e.imageUrl || null,
    tags: e.tags || [],
    organizer: e.organizer || null,
  };
}

function dbToLocal(row: any): EventItem {
  return {
    id: row.id,
    dbId: row.id,
    titleAr: row.title_ar || "",
    titleEn: row.title_en || "",
    type: row.event_type || "conference",
    status: (row.status as any) || "upcoming",
    date: row.date || "",
    endDate: row.end_date || "",
    time: row.time || "",
    location: row.location || "",
    capacity: row.capacity || 100,
    registered: row.registered || 0,
    fee: row.fee || 0,
    description: row.description_ar || "",
    imageUrl: row.image_url || undefined,
    tags: row.tags || [],
    organizer: row.organizer || "",
  };
}

function getLocalEvents(): EventItem[] {
  const stored = localStorage.getItem(STORAGE_KEYS.EVENTS_DATA);
  if (stored) return JSON.parse(stored);
  localStorage.setItem(STORAGE_KEYS.EVENTS_DATA, JSON.stringify(INITIAL_EVENTS));
  return INITIAL_EVENTS;
}
function saveLocalEvents(d: EventItem[]) {
  localStorage.setItem(STORAGE_KEYS.EVENTS_DATA, JSON.stringify(d));
  window.dispatchEvent(new Event("brains_data_changed"));
}

const EMPTY_FORM: Partial<EventItem> = {
  titleAr: "", titleEn: "", type: "conference", status: "upcoming",
  date: "", endDate: "", time: "", location: "", capacity: 100,
  registered: 0, fee: 0, description: "", tags: [], organizer: "", speaker: ""
};

export default function Events() {
  const { t, language } = useApp();
  const [events, setEvents] = useState<EventItem[]>(getLocalEvents);
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");
  const [showForm, setShowForm] = useState(false);
  const [editItem, setEditItem] = useState<EventItem | null>(null);
  const [form, setForm] = useState<Partial<EventItem>>(EMPTY_FORM);
  const [uploading, setUploading] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [dbConnected, setDbConnected] = useState<boolean | null>(null);
  const [tagInput, setTagInput] = useState("");

  // Load from Supabase DB on mount
  useEffect(() => {
    loadFromDB();
  }, []);

  const loadFromDB = async () => {
    setSyncing(true);
    try {
      const { data, error } = await supabase.from("events").select("*").order("date", { ascending: true });
      if (!error && data) {
        const dbEvents = data.map(dbToLocal);
        setDbConnected(true);
        if (dbEvents.length > 0) {
          setEvents(dbEvents);
          saveLocalEvents(dbEvents);
        }
      } else {
        setDbConnected(false);
      }
    } catch {
      setDbConnected(false);
    } finally {
      setSyncing(false);
    }
  };

  const filtered = events.filter(e => {
    const title = language === "ar" ? e.titleAr : e.titleEn;
    return title.toLowerCase().includes(search.toLowerCase()) &&
      (filterType === "all" || e.type === filterType) &&
      (filterStatus === "all" || e.status === filterStatus);
  });

  const stats = {
    total: events.length,
    upcoming: events.filter(e => e.status === "upcoming").length,
    registrations: events.reduce((a, e) => a + e.registered, 0),
    completed: events.filter(e => e.status === "completed").length,
  };

  const openAdd = () => { setEditItem(null); setForm({ ...EMPTY_FORM }); setTagInput(""); setShowForm(true); };
  const openEdit = (e: EventItem) => { setEditItem(e); setForm({ ...e }); setTagInput((e.tags || []).join(", ")); setShowForm(true); };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const path = `events/${Date.now()}.${file.name.split(".").pop()}`;
      const { error } = await supabase.storage.from("brains-files").upload(path, file);
      if (!error) {
        const { data } = supabase.storage.from("brains-files").getPublicUrl(path);
        setForm(f => ({ ...f, imageUrl: data.publicUrl }));
      }
    } finally { setUploading(false); }
  };

  const handleSave = async () => {
    if (!form.titleAr?.trim()) return;
    setSyncing(true);
    const tags = tagInput ? tagInput.split(",").map(t => t.trim()).filter(Boolean) : form.tags || [];

    if (editItem) {
      const updated: EventItem = { ...editItem, ...form, tags } as EventItem;

      // Update in DB if connected
      if (dbConnected && updated.dbId) {
        const { error } = await supabase.from("events").update(localToDb(updated)).eq("id", updated.dbId);
        if (!error) {
          const { data } = await supabase.from("events").select("*").eq("id", updated.dbId).single();
          if (data) {
            const refreshed = dbToLocal(data);
            const all = events.map(e => e.id === editItem.id ? refreshed : e);
            setEvents(all); saveLocalEvents(all);
            setShowForm(false); setSyncing(false); return;
          }
        }
      }
      // Fallback local
      const all = events.map(e => e.id === editItem.id ? updated : e);
      setEvents(all); saveLocalEvents(all);
    } else {
      const newE: EventItem = {
        id: `ev_${Date.now()}`,
        titleAr: form.titleAr || "",
        titleEn: form.titleEn || "",
        type: form.type || "conference",
        status: form.status || "upcoming",
        date: form.date || "",
        endDate: form.endDate || "",
        time: form.time || "",
        location: form.location || "",
        capacity: form.capacity || 100,
        registered: 0,
        fee: form.fee || 0,
        description: form.description || "",
        imageUrl: form.imageUrl,
        tags,
        organizer: form.organizer,
        speaker: form.speaker,
      };

      // Insert into DB
      if (dbConnected) {
        const { data, error } = await supabase.from("events").insert(localToDb(newE)).select().single();
        if (!error && data) {
          const dbEvent = dbToLocal(data);
          const all = [dbEvent, ...events];
          setEvents(all); saveLocalEvents(all);
          setShowForm(false); setSyncing(false); return;
        }
      }
      // Fallback local
      const all = [newE, ...events];
      setEvents(all); saveLocalEvents(all);
    }
    setShowForm(false);
    setSyncing(false);
  };

  const handleDelete = async (event: EventItem) => {
    if (!confirm(t("حذف هذه الفعالية؟", "Delete this event?"))) return;

    if (dbConnected && event.dbId) {
      await supabase.from("events").delete().eq("id", event.dbId);
    }
    const updated = events.filter(e => e.id !== event.id);
    setEvents(updated); saveLocalEvents(updated);
  };

  // Live seat count from DB registrations
  const refreshSeats = async (eventId: string) => {
    if (!dbConnected) return;
    const { count } = await supabase.from("event_registrations").select("*", { count: "exact", head: true }).eq("event_id", eventId).eq("is_waitlist", false);
    if (count !== null) {
      const updated = events.map(e => e.id === eventId || e.dbId === eventId ? { ...e, registered: count } : e);
      setEvents(updated); saveLocalEvents(updated);
      // Also update DB
      await supabase.from("events").update({ registered: count }).eq("id", eventId);
    }
  };

  return (
    <div className="space-y-6 animate-slide-in">
      <div className="page-header flex flex-col sm:flex-row sm:items-center gap-4">
        <div>
          <h1 className="section-title flex items-center gap-2">
            <Calendar className="w-6 h-6 text-primary" />{t("الفعاليات والمؤتمرات", "Events & Conferences")}
          </h1>
          <p className="section-subtitle flex items-center gap-2">
            {dbConnected === true ? (
              <><Wifi className="w-3.5 h-3.5 text-emerald-500" /><span className="text-emerald-600 dark:text-emerald-400">{t("متصل بقاعدة البيانات", "Connected to Database")}</span></>
            ) : dbConnected === false ? (
              <><WifiOff className="w-3.5 h-3.5 text-amber-500" /><span className="text-amber-600">{t("وضع محلي", "Local Mode")}</span></>
            ) : (
              <><Database className="w-3.5 h-3.5 animate-pulse" />{t("جاري الاتصال...", "Connecting...")}</>
            )}
          </p>
        </div>
        <div className="flex gap-2 sm:ms-auto flex-wrap">
          <button onClick={loadFromDB} disabled={syncing} className="btn-outline text-sm py-2 gap-1">
            <RefreshCw className={`w-4 h-4 ${syncing ? "animate-spin" : ""}`} />{t("مزامنة", "Sync")}
          </button>
          <button onClick={openAdd} className="btn-primary gap-2 text-sm py-2">
            <Plus className="w-4 h-4" />{t("فعالية جديدة", "New Event")}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { icon: Calendar, label: t("إجمالي", "Total"), value: stats.total, color: "text-blue-500", bg: "bg-blue-500/10" },
          { icon: Calendar, label: t("قادمة", "Upcoming"), value: stats.upcoming, color: "text-cyan-500", bg: "bg-cyan-500/10" },
          { icon: Users, label: t("التسجيلات", "Registrations"), value: stats.registrations, color: "text-emerald-500", bg: "bg-emerald-500/10" },
          { icon: Check, label: t("مكتملة", "Completed"), value: stats.completed, color: "text-purple-500", bg: "bg-purple-500/10" },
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

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute start-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input type="text" placeholder={t("بحث...", "Search...")} value={search} onChange={e => setSearch(e.target.value)} className="form-input ps-9 py-2.5 text-sm" />
        </div>
        <select value={filterType} onChange={e => setFilterType(e.target.value)} className="form-input py-2.5 text-sm w-full sm:w-44">
          <option value="all">{t("جميع الأنواع", "All Types")}</option>
          {Object.entries(EVENT_TYPES).map(([k, v]) => <option key={k} value={k}>{t(v.ar, v.en)}</option>)}
        </select>
        <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} className="form-input py-2.5 text-sm w-full sm:w-40">
          <option value="all">{t("جميع الحالات", "All Statuses")}</option>
          {Object.entries(STATUS_CONFIG).map(([k, v]) => <option key={k} value={k}>{t(v.ar, v.en)}</option>)}
        </select>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {filtered.map(event => {
          const status = STATUS_CONFIG[event.status] || STATUS_CONFIG.upcoming;
          const eventType = EVENT_TYPES[event.type as keyof typeof EVENT_TYPES];
          const fillRate = Math.round((event.registered / event.capacity) * 100);
          return (
            <div key={event.id} className="rounded-2xl border border-border bg-card overflow-hidden card-hover group">
              {event.imageUrl ? (
                <div className="relative h-44 overflow-hidden">
                  <img src={event.imageUrl} alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                  <div className="absolute bottom-3 start-3 end-3 flex items-end justify-between">
                    <span className={`badge text-xs ${status.cls}`}>{t(status.ar, status.en)}</span>
                    <span className="badge bg-black/50 text-white text-xs">{t(eventType?.ar || "", eventType?.en || "")}</span>
                  </div>
                  <div className="absolute top-2 end-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => openEdit(event)} className="w-7 h-7 rounded-lg bg-white/90 text-gray-700 flex items-center justify-center hover:bg-white"><Edit className="w-3.5 h-3.5" /></button>
                    <button onClick={() => handleDelete(event)} className="w-7 h-7 rounded-lg bg-red-500/90 text-white flex items-center justify-center hover:bg-red-500"><Trash2 className="w-3.5 h-3.5" /></button>
                  </div>
                  {/* Live sync badge */}
                  {dbConnected && event.dbId && (
                    <button onClick={() => refreshSeats(event.dbId!)}
                            className="absolute top-2 start-2 w-7 h-7 rounded-lg bg-white/80 text-primary flex items-center justify-center hover:bg-white opacity-0 group-hover:opacity-100 transition-opacity"
                            title={t("تحديث المقاعد", "Refresh Seats")}>
                      <RefreshCw className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              ) : (
                <div className="relative h-24 bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center">
                  <Calendar className="w-10 h-10 text-primary/40" />
                  <div className="absolute top-2 end-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => openEdit(event)} className="w-7 h-7 rounded-lg bg-white/90 text-gray-700 flex items-center justify-center hover:bg-white"><Edit className="w-3.5 h-3.5" /></button>
                    <button onClick={() => handleDelete(event)} className="w-7 h-7 rounded-lg bg-red-500/90 text-white flex items-center justify-center hover:bg-red-500"><Trash2 className="w-3.5 h-3.5" /></button>
                  </div>
                </div>
              )}
              <div className="p-4">
                <h3 className="font-semibold text-foreground mb-3 leading-snug text-sm">{language === "ar" ? event.titleAr : event.titleEn}</h3>
                <div className="space-y-1.5 mb-3">
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Calendar className="w-3.5 h-3.5" />
                    {new Date(event.date).toLocaleDateString(language === "ar" ? "ar-BH" : "en-BH", { day: "numeric", month: "long", year: "numeric" })}
                    {event.time && <span className="text-muted-foreground">• {event.time}</span>}
                  </div>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground"><MapPin className="w-3.5 h-3.5" /><span className="truncate">{event.location}</span></div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-xs text-muted-foreground"><Users className="w-3.5 h-3.5" />{event.registered}/{event.capacity}</div>
                    {event.fee === 0
                      ? <span className="badge bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 text-xs">{t("مجاني", "Free")}</span>
                      : <span className="text-xs font-semibold text-primary"><DollarSign className="w-3 h-3 inline" />{event.fee} {t("د.ب", "BHD")}</span>
                    }
                  </div>
                </div>
                <div className="mb-3">
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-muted-foreground">{t("الإشغال", "Fill Rate")}</span>
                    <span className={`font-medium ${fillRate > 90 ? "text-red-500" : fillRate > 70 ? "text-amber-500" : "text-emerald-500"}`}>{fillRate}%</span>
                  </div>
                  <div className="w-full bg-muted rounded-full h-1.5">
                    <div className={`h-1.5 rounded-full ${fillRate > 90 ? "bg-red-500" : fillRate > 70 ? "bg-amber-500" : "bg-emerald-500"}`} style={{ width: `${Math.min(fillRate, 100)}%` }} />
                  </div>
                </div>
                {event.tags && event.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1 mb-3">
                    {event.tags.map(tag => <span key={tag} className="badge bg-muted text-muted-foreground text-[10px]">{tag}</span>)}
                  </div>
                )}
                <div className="flex gap-2">
                  <Link to={`/event-registration?event=${event.dbId || event.id}`}
                        className="btn-outline flex-1 py-1.5 text-xs gap-1 flex items-center justify-center">
                    <LinkIcon className="w-3 h-3" />{t("تسجيل الزوار", "Register")}
                  </Link>
                  <button onClick={() => openEdit(event)} className="btn-outline px-3 py-1.5 text-xs gap-1"><Edit className="w-3 h-3" /></button>
                  <button onClick={() => handleDelete(event)} className="px-3 py-1.5 rounded-xl border border-red-500/30 text-red-500 hover:bg-red-500/10 text-xs transition-colors"><Trash2 className="w-3.5 h-3.5" /></button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
      {filtered.length === 0 && (
        <div className="text-center py-16 text-muted-foreground">
          <Calendar className="w-12 h-12 mx-auto mb-3 opacity-20" />
          <p>{t("لا توجد نتائج", "No results")}</p>
        </div>
      )}

      {/* Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-card rounded-2xl border border-border p-6 w-full max-w-lg shadow-2xl my-4 animate-slide-in">
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-bold text-foreground text-lg">{editItem ? t("تعديل الفعالية", "Edit Event") : t("فعالية جديدة", "New Event")}</h3>
              <div className="flex items-center gap-2">
                {dbConnected && <span className="flex items-center gap-1 text-xs text-emerald-600"><Wifi className="w-3 h-3" />{t("يحفظ في DB", "Saves to DB")}</span>}
                <button onClick={() => setShowForm(false)}><X className="w-4 h-4 text-muted-foreground" /></button>
              </div>
            </div>
            <div className="space-y-3 max-h-[65vh] overflow-y-auto">
              {/* Image */}
              <div className="h-36 rounded-xl bg-muted overflow-hidden relative flex items-center justify-center">
                {form.imageUrl ? <img src={form.imageUrl} alt="" className="w-full h-full object-cover" /> : <Image className="w-8 h-8 text-muted-foreground" />}
                <label className="absolute bottom-2 end-2 btn-primary text-xs py-1.5 cursor-pointer gap-1 flex items-center">
                  <Upload className="w-3.5 h-3.5" />{uploading ? t("جاري...", "Uploading...") : t("رفع صورة", "Upload")}
                  <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} disabled={uploading} />
                </label>
                {form.imageUrl && (
                  <button onClick={() => setForm(f => ({ ...f, imageUrl: "" }))}
                          className="absolute top-2 end-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center">
                    <X className="w-3 h-3" />
                  </button>
                )}
              </div>
              {/* URL fallback */}
              <div>
                <label className="block text-xs font-semibold mb-1 text-foreground">{t("أو رابط صورة URL", "Or Image URL")}</label>
                <input dir="ltr" type="url" value={form.imageUrl || ""} onChange={e => setForm(f => ({ ...f, imageUrl: e.target.value }))} className="form-input text-sm" placeholder="https://..." />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1 text-foreground">{t("العنوان بالعربية", "Arabic Title")} *</label>
                  <input dir="rtl" type="text" value={form.titleAr || ""} onChange={e => setForm(f => ({ ...f, titleAr: e.target.value }))} className="form-input text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1 text-foreground">{t("العنوان بالإنجليزية", "English Title")}</label>
                  <input dir="ltr" type="text" value={form.titleEn || ""} onChange={e => setForm(f => ({ ...f, titleEn: e.target.value }))} className="form-input text-sm" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1 text-foreground">{t("النوع", "Type")}</label>
                  <select value={form.type || "conference"} onChange={e => setForm(f => ({ ...f, type: e.target.value }))} className="form-input text-sm">
                    {Object.entries(EVENT_TYPES).map(([k, v]) => <option key={k} value={k}>{t(v.ar, v.en)}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1 text-foreground">{t("الحالة", "Status")}</label>
                  <select value={form.status || "upcoming"} onChange={e => setForm(f => ({ ...f, status: e.target.value as any }))} className="form-input text-sm">
                    {Object.entries(STATUS_CONFIG).map(([k, v]) => <option key={k} value={k}>{t(v.ar, v.en)}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1 text-foreground">{t("تاريخ البداية", "Start Date")}</label>
                  <input type="date" value={form.date || ""} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} className="form-input text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1 text-foreground">{t("تاريخ النهاية", "End Date")}</label>
                  <input type="date" value={form.endDate || ""} onChange={e => setForm(f => ({ ...f, endDate: e.target.value }))} className="form-input text-sm" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1 text-foreground">{t("الوقت", "Time")}</label>
                  <input type="text" value={form.time || ""} onChange={e => setForm(f => ({ ...f, time: e.target.value }))} className="form-input text-sm" placeholder="4:00 PM – 7:00 PM" />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1 text-foreground">{t("رسوم التسجيل (د.ب)", "Fee (BHD)")}</label>
                  <input type="number" value={form.fee || 0} onChange={e => setForm(f => ({ ...f, fee: Number(e.target.value) }))} className="form-input text-sm" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1 text-foreground">{t("المكان", "Location")}</label>
                <input type="text" value={form.location || ""} onChange={e => setForm(f => ({ ...f, location: e.target.value }))} className="form-input text-sm" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1 text-foreground">{t("السعة", "Capacity")}</label>
                  <input type="number" value={form.capacity || 100} onChange={e => setForm(f => ({ ...f, capacity: Number(e.target.value) }))} className="form-input text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1 text-foreground">{t("المسجلون حالياً", "Currently Registered")}</label>
                  <input type="number" value={form.registered || 0} onChange={e => setForm(f => ({ ...f, registered: Number(e.target.value) }))} className="form-input text-sm" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1 text-foreground">{t("الوصف", "Description")}</label>
                <textarea value={form.description || ""} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} className="form-input resize-none h-20 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1 text-foreground">{t("المنظم", "Organizer")}</label>
                <input type="text" value={form.organizer || ""} onChange={e => setForm(f => ({ ...f, organizer: e.target.value }))} className="form-input text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1 text-foreground">{t("الوسوم (مفصولة بفاصلة)", "Tags (comma separated)")}</label>
                <input type="text" value={tagInput} onChange={e => setTagInput(e.target.value)} className="form-input text-sm" placeholder={t("ذكاء اصطناعي، بحث، ابتكار", "AI, Research, Innovation")} />
              </div>
            </div>
            <div className="flex gap-3 mt-5">
              <button onClick={() => setShowForm(false)} className="btn-outline flex-1">{t("إلغاء", "Cancel")}</button>
              <button onClick={handleSave} disabled={uploading || syncing} className="btn-primary flex-1 gap-2">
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
