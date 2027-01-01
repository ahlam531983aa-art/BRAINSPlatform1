import { useState, useEffect, useCallback } from "react";
import {
  Bell, Plus, Trash2, X, Check, Filter, Search, Clock, AlertTriangle,
  Users, BookOpen, Calendar, CheckCircle, RefreshCw, Settings,
  Zap, Timer, Mail, BellRing, Archive, Star, Info
} from "lucide-react";
import { useApp } from "@/contexts/AppContext";
import { STORAGE_KEYS } from "@/constants";

interface Notification {
  id: string;
  type: "membership_expiry" | "workflow_delay" | "approval" | "rejection" | "event" | "system" | "ai" | "payment" | "new_member" | "research";
  titleAr: string;
  titleEn: string;
  bodyAr: string;
  bodyEn: string;
  priority: "urgent" | "high" | "medium" | "low";
  isRead: boolean;
  isArchived: boolean;
  createdAt: string;
  scheduledAt?: string;
  userId?: string;
  entityType?: string;
  entityId?: string;
  actionUrl?: string;
}

type TabType = "all" | "unread" | "archived";

const TYPE_CONFIG: Record<string, { ar: string; en: string; icon: React.ElementType; color: string; bg: string }> = {
  membership_expiry: { ar: "انتهاء عضوية", en: "Membership Expiry", icon: Users, color: "text-amber-600", bg: "bg-amber-500/10" },
  workflow_delay: { ar: "تأخر سير عمل", en: "Workflow Delay", icon: Timer, color: "text-red-600", bg: "bg-red-500/10" },
  approval: { ar: "اعتماد", en: "Approval", icon: CheckCircle, color: "text-emerald-600", bg: "bg-emerald-500/10" },
  rejection: { ar: "رفض", en: "Rejection", icon: X, color: "text-red-600", bg: "bg-red-500/10" },
  event: { ar: "فعالية", en: "Event", icon: Calendar, color: "text-blue-600", bg: "bg-blue-500/10" },
  system: { ar: "النظام", en: "System", icon: Settings, color: "text-gray-600", bg: "bg-gray-500/10" },
  ai: { ar: "ذكاء اصطناعي", en: "AI", icon: Zap, color: "text-violet-600", bg: "bg-violet-500/10" },
  payment: { ar: "دفع", en: "Payment", icon: CheckCircle, color: "text-green-600", bg: "bg-green-500/10" },
  new_member: { ar: "عضو جديد", en: "New Member", icon: Users, color: "text-teal-600", bg: "bg-teal-500/10" },
  research: { ar: "بحث علمي", en: "Research", icon: BookOpen, color: "text-purple-600", bg: "bg-purple-500/10" },
};

const PRIORITY_CONFIG: Record<string, { ar: string; en: string; dot: string; badge: string }> = {
  urgent: { ar: "عاجل", en: "Urgent", dot: "bg-red-500", badge: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400" },
  high: { ar: "عالية", en: "High", dot: "bg-amber-500", badge: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400" },
  medium: { ar: "متوسطة", en: "Medium", dot: "bg-blue-500", badge: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400" },
  low: { ar: "منخفضة", en: "Low", dot: "bg-gray-400", badge: "bg-muted text-muted-foreground" },
};

// Generate smart notifications from platform data
function generateSmartNotifications(): Notification[] {
  const notifications: Notification[] = [];
  const now = new Date();

  try {
    // Check membership expiry (30 and 7 days)
    const members = JSON.parse(localStorage.getItem(STORAGE_KEYS.MEMBERS_DATA) || "[]");
    members.forEach((m: any) => {
      if (m.membershipExpiry) {
        const expiry = new Date(m.membershipExpiry);
        const daysLeft = Math.ceil((expiry.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
        if (daysLeft === 30 || (daysLeft <= 7 && daysLeft > 0)) {
          notifications.push({
            id: `expiry_${m.id}`,
            type: "membership_expiry",
            titleAr: `انتهاء عضوية: ${m.fullNameAr || m.username}`,
            titleEn: `Membership Expiry: ${m.fullNameEn || m.username}`,
            bodyAr: `تنتهي عضوية العضو ${m.fullNameAr} خلال ${daysLeft} يوم (${new Date(m.membershipExpiry).toLocaleDateString("ar-BH")})`,
            bodyEn: `Membership of ${m.fullNameEn || m.fullNameAr} expires in ${daysLeft} days (${new Date(m.membershipExpiry).toLocaleDateString()})`,
            priority: daysLeft <= 7 ? "urgent" : "high",
            isRead: false,
            isArchived: false,
            createdAt: new Date().toISOString(),
            entityType: "member",
            entityId: m.id,
            actionUrl: "/members",
          });
        }
      }
    });

    // Check overdue workflow tasks
    const workflows = JSON.parse(localStorage.getItem(STORAGE_KEYS.WORKFLOWS_DATA) || "[]");
    workflows.forEach((wf: any) => {
      (wf.tasks || []).forEach((task: any) => {
        if (task.status !== "completed" && task.status !== "approved" && task.dueDate) {
          const due = new Date(task.dueDate);
          if (due < now) {
            notifications.push({
              id: `wf_delay_${task.id}`,
              type: "workflow_delay",
              titleAr: `تأخر في مهمة: ${task.title}`,
              titleEn: `Delayed Task: ${task.title}`,
              bodyAr: `المهمة "${task.title}" في مسار "${wf.nameAr}" متأخرة منذ ${new Date(task.dueDate).toLocaleDateString("ar-BH")}`,
              bodyEn: `Task "${task.title}" in workflow "${wf.nameEn || wf.nameAr}" is overdue since ${new Date(task.dueDate).toLocaleDateString()}`,
              priority: "high",
              isRead: false,
              isArchived: false,
              createdAt: new Date().toISOString(),
              entityType: "workflow",
              entityId: wf.id,
              actionUrl: "/workflow",
            });
          }
        }
      });
    });

    // Check pending members
    const pendingMembers = members.filter((m: any) => m.status === "pending");
    if (pendingMembers.length > 0) {
      notifications.push({
        id: `pending_members_${now.toDateString()}`,
        type: "new_member",
        titleAr: `${pendingMembers.length} طلب عضوية بانتظار الاعتماد`,
        titleEn: `${pendingMembers.length} Membership Request(s) Pending Approval`,
        bodyAr: `يوجد ${pendingMembers.length} طلب عضوية جديد بانتظار المراجعة والاعتماد.`,
        bodyEn: `There are ${pendingMembers.length} new membership request(s) waiting for review.`,
        priority: pendingMembers.length > 5 ? "high" : "medium",
        isRead: false,
        isArchived: false,
        createdAt: new Date().toISOString(),
        entityType: "members",
        actionUrl: "/members",
      });
    }
  } catch (e) {
    console.log("Smart notification generation error:", e);
  }

  return notifications;
}

function getStoredNotifications(): Notification[] {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS_DATA) || "[]");
    return stored;
  } catch { return []; }
}

function saveStoredNotifications(data: Notification[]) {
  try {
    localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS_DATA, JSON.stringify(data));
    window.dispatchEvent(new Event("brains_data_changed"));
  } catch {}
}

function mergeNotifications(stored: Notification[], smart: Notification[]): Notification[] {
  const existingIds = new Set(stored.map(n => n.id));
  const newSmart = smart.filter(n => !existingIds.has(n.id));
  return [...newSmart, ...stored].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export default function NotificationsPage() {
  const { t, language } = useApp();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [filterPriority, setFilterPriority] = useState("all");
  const [activeTab, setActiveTab] = useState<TabType>("all");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<Partial<Notification>>({ type: "system", priority: "medium" });
  const [pushGranted, setPushGranted] = useState(false);

  const loadNotifications = useCallback(() => {
    const stored = getStoredNotifications();
    const smart = generateSmartNotifications();
    const merged = mergeNotifications(stored, smart);
    setNotifications(merged);
    saveStoredNotifications(merged);
  }, []);

  useEffect(() => {
    loadNotifications();
    // Check push notification permission
    if ("Notification" in window) {
      setPushGranted(Notification.permission === "granted");
    }
  }, [loadNotifications]);

  useEffect(() => {
    const handler = () => loadNotifications();
    window.addEventListener("brains_data_changed", handler);
    return () => window.removeEventListener("brains_data_changed", handler);
  }, [loadNotifications]);

  const requestPushPermission = async () => {
    if (!("Notification" in window)) return;
    const result = await Notification.requestPermission();
    setPushGranted(result === "granted");
    if (result === "granted") {
      new Notification("BRAINS - إشعارات مفعّلة", {
        body: "ستصلك الآن إشعارات فورية من منصة BRAINS",
        icon: "/favicon.svg",
      });
    }
  };

  const markRead = (id: string) => {
    const updated = notifications.map(n => n.id === id ? { ...n, isRead: true } : n);
    setNotifications(updated);
    saveStoredNotifications(updated);
  };

  const markAllRead = () => {
    const updated = notifications.map(n => ({ ...n, isRead: true }));
    setNotifications(updated);
    saveStoredNotifications(updated);
  };

  const archiveNotification = (id: string) => {
    const updated = notifications.map(n => n.id === id ? { ...n, isArchived: true } : n);
    setNotifications(updated);
    saveStoredNotifications(updated);
  };

  const deleteNotification = (id: string) => {
    const updated = notifications.filter(n => n.id !== id);
    setNotifications(updated);
    saveStoredNotifications(updated);
  };

  const clearAll = () => {
    if (!confirm(t("حذف جميع الإشعارات؟", "Delete all notifications?"))) return;
    setNotifications([]);
    saveStoredNotifications([]);
  };

  const addNotification = () => {
    if (!form.titleAr?.trim()) return;
    const newN: Notification = {
      id: `n_${Date.now()}`,
      type: (form.type as any) || "system",
      titleAr: form.titleAr,
      titleEn: form.titleEn || form.titleAr,
      bodyAr: form.bodyAr || "",
      bodyEn: form.bodyEn || "",
      priority: (form.priority as any) || "medium",
      isRead: false,
      isArchived: false,
      createdAt: new Date().toISOString(),
      scheduledAt: form.scheduledAt,
      actionUrl: form.actionUrl,
    };
    const updated = [newN, ...notifications];
    setNotifications(updated);
    saveStoredNotifications(updated);
    setShowForm(false);
    setForm({ type: "system", priority: "medium" });

    // Send browser push if permitted
    if (pushGranted && "Notification" in window && Notification.permission === "granted") {
      new Notification(`BRAINS - ${newN.titleAr}`, {
        body: newN.bodyAr,
        icon: "/favicon.svg",
      });
    }
  };

  const filtered = notifications.filter(n => {
    const title = language === "ar" ? n.titleAr : n.titleEn;
    const body = language === "ar" ? n.bodyAr : n.bodyEn;
    const matchSearch = !search || title.toLowerCase().includes(search.toLowerCase()) || body.toLowerCase().includes(search.toLowerCase());
    const matchType = filterType === "all" || n.type === filterType;
    const matchPriority = filterPriority === "all" || n.priority === filterPriority;
    const matchTab = activeTab === "all" ? !n.isArchived :
                     activeTab === "unread" ? !n.isRead && !n.isArchived :
                     n.isArchived;
    return matchSearch && matchType && matchPriority && matchTab;
  });

  const stats = {
    total: notifications.filter(n => !n.isArchived).length,
    unread: notifications.filter(n => !n.isRead && !n.isArchived).length,
    urgent: notifications.filter(n => n.priority === "urgent" && !n.isRead).length,
    archived: notifications.filter(n => n.isArchived).length,
  };

  return (
    <div className="space-y-6 animate-slide-in">
      <div className="page-header flex flex-col sm:flex-row sm:items-center gap-4">
        <div>
          <h1 className="section-title flex items-center gap-2">
            <Bell className="w-6 h-6 text-primary" />{t("الإشعارات الذكية", "Smart Notifications")}
          </h1>
          <p className="section-subtitle">{t("إشعارات تلقائية ذكية مع مؤقتات وتنبيهات فورية عند انتهاء العضويات وتأخر المهام", "Smart auto notifications with timers and instant alerts for membership expiry and task delays")}</p>
        </div>
        <div className="flex gap-2 sm:ms-auto flex-wrap">
          {!pushGranted && (
            <button onClick={requestPushPermission} className="btn-outline text-sm py-2 gap-1">
              <BellRing className="w-4 h-4" />{t("تفعيل الإشعارات الفورية", "Enable Push Notifications")}
            </button>
          )}
          {pushGranted && (
            <span className="flex items-center gap-1 text-xs text-emerald-600 font-semibold px-3 py-2 bg-emerald-500/10 rounded-xl border border-emerald-500/20">
              <Check className="w-3.5 h-3.5" />{t("إشعارات الدفع مفعّلة", "Push Enabled")}
            </span>
          )}
          <button onClick={loadNotifications} className="btn-outline text-sm py-2 gap-1">
            <RefreshCw className="w-4 h-4" />{t("تحديث", "Refresh")}
          </button>
          <button onClick={() => setShowForm(true)} className="btn-primary text-sm py-2 gap-1">
            <Plus className="w-4 h-4" />{t("إشعار جديد", "New Notification")}
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { icon: Bell, label: t("إجمالي الإشعارات", "Total Notifications"), value: stats.total, color: "text-blue-600", bg: "bg-blue-500/10" },
          { icon: Info, label: t("غير مقروءة", "Unread"), value: stats.unread, color: "text-amber-600", bg: "bg-amber-500/10" },
          { icon: AlertTriangle, label: t("عاجلة", "Urgent"), value: stats.urgent, color: "text-red-600", bg: "bg-red-500/10" },
          { icon: Archive, label: t("المؤرشفة", "Archived"), value: stats.archived, color: "text-gray-600", bg: "bg-gray-500/10" },
        ].map(s => (
          <div key={s.label} className="stat-card">
            <div className={`w-11 h-11 rounded-xl ${s.bg} flex items-center justify-center mb-3`}><s.icon className={`w-5 h-5 ${s.color}`} /></div>
            <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
            <p className="text-xs text-muted-foreground">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Smart Alerts Banner */}
      <div className="rounded-2xl border border-primary/20 bg-gradient-to-r from-primary/5 to-teal-500/5 p-4 flex items-center gap-4">
        <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center shrink-0">
          <Zap className="w-5 h-5 text-white" />
        </div>
        <div className="flex-1">
          <p className="text-sm font-semibold text-foreground">{t("الإشعارات الذكية التلقائية نشطة", "Smart Automatic Notifications Active")}</p>
          <p className="text-xs text-muted-foreground">{t("يتم فحص انتهاء العضويات وتأخر المهام تلقائياً عند كل تحديث", "Membership expiry and task delays are automatically checked on each refresh")}</p>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-xs text-emerald-600 font-semibold">{t("نشط", "Active")}</span>
        </div>
      </div>

      {/* Tabs & Actions */}
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
        <div className="flex gap-1">
          {([
            { key: "all", ar: "الكل", en: "All" },
            { key: "unread", ar: "غير مقروءة", en: "Unread" },
            { key: "archived", ar: "المؤرشفة", en: "Archived" },
          ] as const).map(tab => (
            <button key={tab.key} onClick={() => setActiveTab(tab.key)}
                    className={`px-3 py-2 rounded-xl text-sm font-medium transition-all ${activeTab === tab.key ? "bg-primary text-white" : "bg-card border border-border text-muted-foreground hover:bg-muted"}`}>
              {t(tab.ar, tab.en)}
              {tab.key === "unread" && stats.unread > 0 && <span className="ms-1.5 w-4 h-4 inline-flex items-center justify-center bg-red-500 text-white text-[9px] rounded-full font-bold">{stats.unread}</span>}
            </button>
          ))}
        </div>
        <div className="flex gap-2 sm:ms-auto">
          {stats.unread > 0 && <button onClick={markAllRead} className="btn-outline text-xs py-1.5 gap-1"><Check className="w-3.5 h-3.5" />{t("قراءة الكل", "Mark All Read")}</button>}
          {notifications.length > 0 && <button onClick={clearAll} className="btn-outline text-xs py-1.5 text-red-500 hover:border-red-500/30 gap-1"><Trash2 className="w-3.5 h-3.5" />{t("مسح الكل", "Clear All")}</button>}
        </div>
      </div>

      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute start-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input type="text" placeholder={t("بحث في الإشعارات...", "Search notifications...")} value={search} onChange={e => setSearch(e.target.value)} className="form-input ps-9 py-2.5 text-sm" />
        </div>
        <select value={filterType} onChange={e => setFilterType(e.target.value)} className="form-input py-2.5 text-sm w-full sm:w-44">
          <option value="all">{t("جميع الأنواع", "All Types")}</option>
          {Object.entries(TYPE_CONFIG).map(([k, v]) => <option key={k} value={k}>{t(v.ar, v.en)}</option>)}
        </select>
        <select value={filterPriority} onChange={e => setFilterPriority(e.target.value)} className="form-input py-2.5 text-sm w-full sm:w-36">
          <option value="all">{t("الكل", "All Priorities")}</option>
          {Object.entries(PRIORITY_CONFIG).map(([k, v]) => <option key={k} value={k}>{t(v.ar, v.en)}</option>)}
        </select>
      </div>

      {/* Notifications List */}
      <div className="space-y-2">
        {filtered.map(n => {
          const typeCfg = TYPE_CONFIG[n.type] || TYPE_CONFIG.system;
          const priCfg = PRIORITY_CONFIG[n.priority] || PRIORITY_CONFIG.medium;
          const TypeIcon = typeCfg.icon;
          return (
            <div key={n.id} onClick={() => !n.isRead && markRead(n.id)}
                 className={`rounded-2xl border p-4 transition-all group cursor-pointer ${n.isRead ? "border-border bg-card opacity-80" : "border-primary/20 bg-primary/3 shadow-sm"}`}>
              <div className="flex items-start gap-3">
                <div className={`w-10 h-10 rounded-xl ${typeCfg.bg} flex items-center justify-center shrink-0`}>
                  <TypeIcon className={`w-5 h-5 ${typeCfg.color}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <h4 className={`text-sm font-semibold ${n.isRead ? "text-muted-foreground" : "text-foreground"}`}>
                      {language === "ar" ? n.titleAr : n.titleEn}
                    </h4>
                    <span className={`badge text-[10px] ${priCfg.badge}`}>{t(priCfg.ar, priCfg.en)}</span>
                    {!n.isRead && <span className="w-1.5 h-1.5 rounded-full bg-primary shrink-0" />}
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {language === "ar" ? n.bodyAr : n.bodyEn}
                  </p>
                  <div className="flex items-center gap-2 mt-2 text-xs text-muted-foreground">
                    <Clock className="w-3 h-3" />
                    {new Date(n.createdAt).toLocaleString(language === "ar" ? "ar-BH" : "en-BH")}
                    {n.scheduledAt && <span className="text-amber-500">⏰ {new Date(n.scheduledAt).toLocaleString()}</span>}
                  </div>
                </div>
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                  {!n.isRead && (
                    <button onClick={e => { e.stopPropagation(); markRead(n.id); }} className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground" title={t("تحديد كمقروء", "Mark as read")}>
                      <Check className="w-3.5 h-3.5" />
                    </button>
                  )}
                  {!n.isArchived && (
                    <button onClick={e => { e.stopPropagation(); archiveNotification(n.id); }} className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground" title={t("أرشفة", "Archive")}>
                      <Archive className="w-3.5 h-3.5" />
                    </button>
                  )}
                  <button onClick={e => { e.stopPropagation(); deleteNotification(n.id); }} className="p-1.5 rounded-lg hover:bg-red-500/10 text-muted-foreground hover:text-red-500" title={t("حذف", "Delete")}>
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
        {filtered.length === 0 && (
          <div className="text-center py-16 text-muted-foreground">
            <Bell className="w-12 h-12 mx-auto mb-3 opacity-20" />
            <p className="font-semibold text-foreground">{t("لا توجد إشعارات", "No notifications")}</p>
            <p className="text-xs mt-1">{t("ستظهر الإشعارات الجديدة هنا تلقائياً", "New notifications will appear here automatically")}</p>
          </div>
        )}
      </div>

      {/* Add Notification Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-card rounded-2xl border border-border p-6 w-full max-w-lg shadow-2xl my-4 animate-slide-in">
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-bold text-foreground">{t("إشعار جديد", "New Notification")}</h3>
              <button onClick={() => setShowForm(false)}><X className="w-4 h-4 text-muted-foreground" /></button>
            </div>
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div><label className="block text-xs font-semibold mb-1 text-foreground">{t("النوع", "Type")}</label>
                  <select value={form.type || "system"} onChange={e => setForm(f => ({ ...f, type: e.target.value as any }))} className="form-input text-sm">
                    {Object.entries(TYPE_CONFIG).map(([k, v]) => <option key={k} value={k}>{t(v.ar, v.en)}</option>)}
                  </select>
                </div>
                <div><label className="block text-xs font-semibold mb-1 text-foreground">{t("الأولوية", "Priority")}</label>
                  <select value={form.priority || "medium"} onChange={e => setForm(f => ({ ...f, priority: e.target.value as any }))} className="form-input text-sm">
                    {Object.entries(PRIORITY_CONFIG).map(([k, v]) => <option key={k} value={k}>{t(v.ar, v.en)}</option>)}
                  </select>
                </div>
              </div>
              <div><label className="block text-xs font-semibold mb-1 text-foreground">{t("العنوان بالعربية", "Arabic Title")} *</label><input dir="rtl" type="text" value={form.titleAr || ""} onChange={e => setForm(f => ({ ...f, titleAr: e.target.value }))} className="form-input text-sm" /></div>
              <div><label className="block text-xs font-semibold mb-1 text-foreground">{t("العنوان بالإنجليزية", "English Title")}</label><input dir="ltr" type="text" value={form.titleEn || ""} onChange={e => setForm(f => ({ ...f, titleEn: e.target.value }))} className="form-input text-sm" /></div>
              <div><label className="block text-xs font-semibold mb-1 text-foreground">{t("المحتوى بالعربية", "Arabic Body")}</label><textarea dir="rtl" value={form.bodyAr || ""} onChange={e => setForm(f => ({ ...f, bodyAr: e.target.value }))} className="form-input resize-none h-16 text-sm" /></div>
              <div><label className="block text-xs font-semibold mb-1 text-foreground">{t("جدولة الإرسال (اختياري)", "Schedule Send (Optional)")}</label><input type="datetime-local" value={form.scheduledAt || ""} onChange={e => setForm(f => ({ ...f, scheduledAt: e.target.value }))} className="form-input text-sm" /></div>
              <div><label className="block text-xs font-semibold mb-1 text-foreground">{t("رابط الإجراء (اختياري)", "Action URL (Optional)")}</label><input dir="ltr" type="text" value={form.actionUrl || ""} onChange={e => setForm(f => ({ ...f, actionUrl: e.target.value }))} className="form-input text-sm" placeholder="/members" /></div>
            </div>
            <div className="flex gap-3 mt-5">
              <button onClick={() => setShowForm(false)} className="btn-outline flex-1">{t("إلغاء", "Cancel")}</button>
              <button onClick={addNotification} className="btn-primary flex-1 gap-2"><Mail className="w-4 h-4" />{t("إرسال الإشعار", "Send Notification")}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
