import { useState, useEffect } from "react";
import {
  Shield, Search, Download, RefreshCw, LogIn, LogOut, Plus, Edit, Trash2,
  Filter, Calendar, User, Clock, ChevronDown, ChevronUp, AlertTriangle,
  CheckCircle, Activity, FileText, Users, Settings, Database
} from "lucide-react";
import { useApp } from "@/contexts/AppContext";
import { STORAGE_KEYS } from "@/constants";

interface AuditEntry {
  id: string;
  action: string;
  userId?: string;
  userEmail?: string;
  userName?: string;
  entityType?: string;
  entityId?: string;
  entityName?: string;
  oldValue?: string;
  newValue?: string;
  ip?: string;
  userAgent?: string;
  timestamp: string;
  status: "success" | "failed" | "warning";
  details?: string;
}

type ActionType = "all" | "LOGIN" | "LOGOUT" | "CREATE" | "UPDATE" | "DELETE" | "VIEW" | "EXPORT" | "PAYMENT" | "SYSTEM";

const ACTION_CONFIG: Record<string, { ar: string; en: string; icon: React.ElementType; color: string; bg: string }> = {
  LOGIN: { ar: "تسجيل دخول", en: "Login", icon: LogIn, color: "text-emerald-600", bg: "bg-emerald-500/10" },
  LOGOUT: { ar: "تسجيل خروج", en: "Logout", icon: LogOut, color: "text-amber-600", bg: "bg-amber-500/10" },
  CREATE: { ar: "إضافة", en: "Create", icon: Plus, color: "text-blue-600", bg: "bg-blue-500/10" },
  UPDATE: { ar: "تعديل", en: "Update", icon: Edit, color: "text-purple-600", bg: "bg-purple-500/10" },
  DELETE: { ar: "حذف", en: "Delete", icon: Trash2, color: "text-red-600", bg: "bg-red-500/10" },
  VIEW: { ar: "عرض", en: "View", icon: FileText, color: "text-teal-600", bg: "bg-teal-500/10" },
  EXPORT: { ar: "تصدير", en: "Export", icon: Download, color: "text-indigo-600", bg: "bg-indigo-500/10" },
  PAYMENT: { ar: "دفع", en: "Payment", icon: CheckCircle, color: "text-green-600", bg: "bg-green-500/10" },
  SYSTEM: { ar: "نظام", en: "System", icon: Settings, color: "text-gray-600", bg: "bg-gray-500/10" },
};

const STATUS_CONFIG = {
  success: { ar: "نجح", en: "Success", cls: "status-active" },
  failed: { ar: "فشل", en: "Failed", cls: "status-inactive" },
  warning: { ar: "تحذير", en: "Warning", cls: "status-pending" },
};

// Generate enriched audit log from stored data
function getAuditLog(): AuditEntry[] {
  const raw = JSON.parse(localStorage.getItem(STORAGE_KEYS.AUDIT_LOG) || "[]");
  const users = JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS) || "[]");

  const getUserInfo = (userId: string) => users.find((u: any) => u.id === userId);

  const enriched: AuditEntry[] = raw.map((entry: any, i: number) => {
    const user = entry.userId ? getUserInfo(entry.userId) : null;
    return {
      id: entry.id || `audit_${i}`,
      action: entry.action || "SYSTEM",
      userId: entry.userId,
      userEmail: user?.email || entry.email || "النظام",
      userName: user ? (user.fullNameAr || user.username) : "النظام",
      entityType: entry.entityType,
      entityId: entry.entityId,
      entityName: entry.entityName,
      oldValue: entry.oldValue,
      newValue: entry.newValue,
      ip: entry.ip || "127.0.0.1",
      timestamp: entry.timestamp || new Date().toISOString(),
      status: entry.status || "success",
      details: entry.details || "",
    };
  });

  // If no logs, generate demo logs
  if (enriched.length === 0) {
    const demoLogs: AuditEntry[] = [
      { id: "d1", action: "LOGIN", userId: "u1", userEmail: "owner@brains.bh", userName: "مالك المنصة", ip: "192.168.1.1", timestamp: new Date(Date.now() - 1000 * 60 * 5).toISOString(), status: "success", details: "تسجيل دخول ناجح" },
      { id: "d2", action: "CREATE", userId: "u1", userEmail: "owner@brains.bh", userName: "مالك المنصة", entityType: "member", entityName: "عضو جديد", ip: "192.168.1.1", timestamp: new Date(Date.now() - 1000 * 60 * 15).toISOString(), status: "success", details: "تمت إضافة عضو جديد" },
      { id: "d3", action: "UPDATE", userId: "u1", userEmail: "owner@brains.bh", userName: "مالك المنصة", entityType: "settings", entityName: "إعدادات المنصة", oldValue: "اللون الأزرق", newValue: "اللون الأخضر", ip: "192.168.1.1", timestamp: new Date(Date.now() - 1000 * 60 * 30).toISOString(), status: "success" },
      { id: "d4", action: "DELETE", userId: "u1", userEmail: "owner@brains.bh", userName: "مالك المنصة", entityType: "notification", entityName: "إشعار قديم", ip: "192.168.1.1", timestamp: new Date(Date.now() - 1000 * 60 * 60).toISOString(), status: "success" },
      { id: "d5", action: "EXPORT", userId: "u1", userEmail: "owner@brains.bh", userName: "مالك المنصة", entityType: "members", entityName: "تصدير قائمة الأعضاء", ip: "192.168.1.1", timestamp: new Date(Date.now() - 1000 * 60 * 90).toISOString(), status: "success" },
      { id: "d6", action: "LOGIN", userId: "u2", userEmail: "president@brains.bh", userName: "رئيسة الجمعية", ip: "10.0.0.5", timestamp: new Date(Date.now() - 1000 * 60 * 120).toISOString(), status: "success" },
      { id: "d7", action: "LOGIN", userId: "u3", userEmail: "unknown@test.com", userName: "غير معروف", ip: "45.33.32.156", timestamp: new Date(Date.now() - 1000 * 60 * 180).toISOString(), status: "failed", details: "محاولة تسجيل دخول فاشلة - كلمة مرور خاطئة" },
      { id: "d8", action: "CREATE", userId: "u1", userEmail: "owner@brains.bh", userName: "مالك المنصة", entityType: "research", entityName: "بحث في الذكاء الاصطناعي", ip: "192.168.1.1", timestamp: new Date(Date.now() - 1000 * 60 * 240).toISOString(), status: "success" },
      { id: "d9", action: "PAYMENT", userId: "u4", userEmail: "member@brains.bh", userName: "محمد العلي", entityType: "membership", entityName: "رسوم عضوية", ip: "172.16.0.3", timestamp: new Date(Date.now() - 1000 * 60 * 300).toISOString(), status: "success", details: "دفع رسوم عضوية 50 BHD" },
      { id: "d10", action: "LOGOUT", userId: "u2", userEmail: "president@brains.bh", userName: "رئيسة الجمعية", ip: "10.0.0.5", timestamp: new Date(Date.now() - 1000 * 60 * 360).toISOString(), status: "success" },
      { id: "d11", action: "UPDATE", userId: "u1", userEmail: "owner@brains.bh", userName: "مالك المنصة", entityType: "workflow", entityName: "مسار اعتماد العضوية", ip: "192.168.1.1", timestamp: new Date(Date.now() - 1000 * 60 * 420).toISOString(), status: "success" },
      { id: "d12", action: "SYSTEM", userId: undefined, userEmail: "النظام", userName: "النظام التلقائي", entityType: "backup", entityName: "نسخ احتياطي تلقائي", ip: "localhost", timestamp: new Date(Date.now() - 1000 * 60 * 480).toISOString(), status: "success", details: "نسخ احتياطي تلقائي يومي" },
    ];
    return demoLogs;
  }

  return enriched;
}

function addAuditEntry(entry: Partial<AuditEntry>) {
  const log = JSON.parse(localStorage.getItem(STORAGE_KEYS.AUDIT_LOG) || "[]");
  log.unshift({ ...entry, id: `audit_${Date.now()}`, timestamp: new Date().toISOString() });
  localStorage.setItem(STORAGE_KEYS.AUDIT_LOG, JSON.stringify(log.slice(0, 2000)));
  window.dispatchEvent(new Event("brains_data_changed"));
}

export default function AuditLogPage() {
  const { t, language } = useApp();
  const [logs, setLogs] = useState<AuditEntry[]>(getAuditLog);
  const [search, setSearch] = useState("");
  const [filterAction, setFilterAction] = useState<ActionType>("all");
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterUser, setFilterUser] = useState("");
  const [filterDateFrom, setFilterDateFrom] = useState("");
  const [filterDateTo, setFilterDateTo] = useState("");
  const [expanded, setExpanded] = useState<string | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [page, setPage] = useState(1);
  const PER_PAGE = 20;

  useEffect(() => {
    const refresh = () => setLogs(getAuditLog());
    window.addEventListener("brains_data_changed", refresh);
    return () => window.removeEventListener("brains_data_changed", refresh);
  }, []);

  const filtered = logs.filter(log => {
    const matchSearch = !search ||
      log.userName?.toLowerCase().includes(search.toLowerCase()) ||
      log.userEmail?.toLowerCase().includes(search.toLowerCase()) ||
      log.entityName?.toLowerCase().includes(search.toLowerCase()) ||
      log.details?.toLowerCase().includes(search.toLowerCase()) ||
      log.ip?.includes(search);
    const matchAction = filterAction === "all" || log.action === filterAction;
    const matchStatus = filterStatus === "all" || log.status === filterStatus;
    const matchUser = !filterUser || log.userId === filterUser || log.userName?.includes(filterUser);
    const matchFrom = !filterDateFrom || new Date(log.timestamp) >= new Date(filterDateFrom);
    const matchTo = !filterDateTo || new Date(log.timestamp) <= new Date(filterDateTo + "T23:59:59");
    return matchSearch && matchAction && matchStatus && matchUser && matchFrom && matchTo;
  });

  const paginated = filtered.slice(0, page * PER_PAGE);
  const hasMore = paginated.length < filtered.length;

  const stats = {
    total: logs.length,
    today: logs.filter(l => new Date(l.timestamp).toDateString() === new Date().toDateString()).length,
    failed: logs.filter(l => l.status === "failed").length,
    logins: logs.filter(l => l.action === "LOGIN").length,
  };

  const exportCSV = () => {
    const headers = ["الوقت", "المستخدم", "البريد", "الإجراء", "النوع", "الاسم", "IP", "الحالة", "التفاصيل"];
    const rows = filtered.map(l => [
      new Date(l.timestamp).toLocaleString(language === "ar" ? "ar-BH" : "en-BH"),
      l.userName || "", l.userEmail || "", l.action, l.entityType || "", l.entityName || "",
      l.ip || "", l.status, l.details || ""
    ]);
    const csv = [headers, ...rows].map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8;" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob);
    a.download = `BRAINS-AuditLog-${new Date().toISOString().split("T")[0]}.csv`; a.click();
    addAuditEntry({ action: "EXPORT", entityType: "audit_log", entityName: "سجل التدقيق", status: "success", details: `تصدير ${filtered.length} سجل` });
  };

  return (
    <div className="space-y-6 animate-slide-in">
      <div className="page-header flex flex-col sm:flex-row sm:items-center gap-4">
        <div>
          <h1 className="section-title flex items-center gap-2">
            <Shield className="w-6 h-6 text-primary" />{t("سجل التدقيق الشامل", "Comprehensive Audit Log")}
          </h1>
          <p className="section-subtitle">{t("جميع إجراءات النظام مع فلترة متقدمة وتصدير CSV للامتثال والتوثيق", "All system operations with advanced filtering and CSV export for compliance")}</p>
        </div>
        <div className="flex gap-2 sm:ms-auto">
          <button onClick={() => setLogs(getAuditLog())} className="btn-outline text-sm py-2 gap-1">
            <RefreshCw className="w-4 h-4" />{t("تحديث", "Refresh")}
          </button>
          <button onClick={exportCSV} className="btn-primary text-sm py-2 gap-1">
            <Download className="w-4 h-4" />{t("تصدير CSV", "Export CSV")}
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { icon: Activity, label: t("إجمالي السجلات", "Total Records"), value: stats.total, color: "text-blue-600", bg: "bg-blue-500/10" },
          { icon: Clock, label: t("إجراءات اليوم", "Today's Actions"), value: stats.today, color: "text-emerald-600", bg: "bg-emerald-500/10" },
          { icon: LogIn, label: t("عمليات الدخول", "Login Operations"), value: stats.logins, color: "text-purple-600", bg: "bg-purple-500/10" },
          { icon: AlertTriangle, label: t("إجراءات فاشلة", "Failed Actions"), value: stats.failed, color: "text-red-600", bg: "bg-red-500/10" },
        ].map(s => (
          <div key={s.label} className="stat-card">
            <div className={`w-11 h-11 rounded-xl ${s.bg} flex items-center justify-center mb-3`}><s.icon className={`w-5 h-5 ${s.color}`} /></div>
            <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
            <p className="text-xs text-muted-foreground">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Search & Filters */}
      <div className="rounded-2xl border border-border bg-card p-4 space-y-3">
        <div className="flex gap-3">
          <div className="relative flex-1">
            <Search className="absolute start-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input type="text" placeholder={t("بحث بالمستخدم، الإيميل، IP، التفاصيل...", "Search by user, email, IP, details...")} value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} className="form-input ps-9 py-2.5 text-sm" />
          </div>
          <button onClick={() => setShowFilters(!showFilters)} className={`btn-outline text-sm py-2 gap-1 ${showFilters ? "bg-primary/10 border-primary/30" : ""}`}>
            <Filter className="w-4 h-4" />{t("فلترة", "Filter")}
            {showFilters ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
          </button>
        </div>

        {showFilters && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-border">
            <div>
              <label className="block text-xs font-semibold mb-1 text-foreground">{t("نوع الإجراء", "Action Type")}</label>
              <select value={filterAction} onChange={e => { setFilterAction(e.target.value as ActionType); setPage(1); }} className="form-input text-sm py-2">
                <option value="all">{t("الكل", "All")}</option>
                {Object.entries(ACTION_CONFIG).map(([k, v]) => <option key={k} value={k}>{t(v.ar, v.en)}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1 text-foreground">{t("الحالة", "Status")}</label>
              <select value={filterStatus} onChange={e => { setFilterStatus(e.target.value); setPage(1); }} className="form-input text-sm py-2">
                <option value="all">{t("الكل", "All")}</option>
                {Object.entries(STATUS_CONFIG).map(([k, v]) => <option key={k} value={k}>{t(v.ar, v.en)}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1 text-foreground">{t("من تاريخ", "From Date")}</label>
              <input type="date" value={filterDateFrom} onChange={e => { setFilterDateFrom(e.target.value); setPage(1); }} className="form-input text-sm py-2" />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1 text-foreground">{t("إلى تاريخ", "To Date")}</label>
              <input type="date" value={filterDateTo} onChange={e => { setFilterDateTo(e.target.value); setPage(1); }} className="form-input text-sm py-2" />
            </div>
          </div>
        )}

        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>{filtered.length} {t("سجل مطابق", "matching records")}</span>
          {(search || filterAction !== "all" || filterStatus !== "all" || filterDateFrom || filterDateTo) && (
            <button onClick={() => { setSearch(""); setFilterAction("all"); setFilterStatus("all"); setFilterDateFrom(""); setFilterDateTo(""); setPage(1); }} className="text-primary hover:underline">{t("مسح الفلاتر", "Clear Filters")}</button>
          )}
        </div>
      </div>

      {/* Log Table */}
      <div className="rounded-2xl border border-border bg-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr>
                <th className="w-40">{t("الوقت", "Time")}</th>
                <th>{t("المستخدم", "User")}</th>
                <th className="w-28">{t("الإجراء", "Action")}</th>
                <th>{t("العنصر", "Entity")}</th>
                <th className="w-24">{t("IP", "IP")}</th>
                <th className="w-24">{t("الحالة", "Status")}</th>
                <th className="w-12"></th>
              </tr>
            </thead>
            <tbody>
              {paginated.map(log => {
                const actionCfg = ACTION_CONFIG[log.action] || ACTION_CONFIG["SYSTEM"];
                const ActionIcon = actionCfg.icon;
                const statusCfg = STATUS_CONFIG[log.status];
                const isExp = expanded === log.id;
                return (
                  <>
                    <tr key={log.id} className={log.status === "failed" ? "bg-red-500/3" : ""}>
                      <td>
                        <p className="text-xs text-foreground font-mono">{new Date(log.timestamp).toLocaleDateString(language === "ar" ? "ar-BH" : "en-BH", { month: "short", day: "numeric" })}</p>
                        <p className="text-[10px] text-muted-foreground font-mono">{new Date(log.timestamp).toLocaleTimeString(language === "ar" ? "ar-BH" : "en-BH")}</p>
                      </td>
                      <td>
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-full gradient-primary flex items-center justify-center text-white text-xs font-bold shrink-0">
                            {(log.userName || "?").charAt(0)}
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-foreground truncate max-w-32">{log.userName}</p>
                            <p className="text-[10px] text-muted-foreground truncate max-w-32">{log.userEmail}</p>
                          </div>
                        </div>
                      </td>
                      <td>
                        <div className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-lg ${actionCfg.bg}`}>
                          <ActionIcon className={`w-3 h-3 ${actionCfg.color}`} />
                          <span className={`text-[10px] font-semibold ${actionCfg.color}`}>{t(actionCfg.ar, actionCfg.en)}</span>
                        </div>
                      </td>
                      <td>
                        {log.entityName ? (
                          <div>
                            <p className="text-xs font-medium text-foreground">{log.entityName}</p>
                            {log.entityType && <p className="text-[10px] text-muted-foreground">{log.entityType}</p>}
                          </div>
                        ) : (
                          <span className="text-[10px] text-muted-foreground">—</span>
                        )}
                      </td>
                      <td><span className="text-xs font-mono text-muted-foreground">{log.ip}</span></td>
                      <td><span className={`badge text-[10px] ${statusCfg.cls}`}>{t(statusCfg.ar, statusCfg.en)}</span></td>
                      <td>
                        {(log.details || log.oldValue || log.newValue) && (
                          <button onClick={() => setExpanded(isExp ? null : log.id)} className="p-1 rounded hover:bg-muted text-muted-foreground">
                            {isExp ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                          </button>
                        )}
                      </td>
                    </tr>
                    {isExp && (
                      <tr key={`${log.id}_exp`} className="bg-muted/30">
                        <td colSpan={7} className="px-4 py-3">
                          <div className="space-y-2 text-xs">
                            {log.details && <p className="text-foreground"><span className="font-semibold text-muted-foreground">{t("التفاصيل:", "Details:")} </span>{log.details}</p>}
                            {log.oldValue && <p className="text-red-500"><span className="font-semibold">{t("القيمة القديمة:", "Old Value:")} </span>{log.oldValue}</p>}
                            {log.newValue && <p className="text-emerald-600"><span className="font-semibold">{t("القيمة الجديدة:", "New Value:")} </span>{log.newValue}</p>}
                            {log.entityId && <p className="text-muted-foreground font-mono">{t("المعرف:", "ID:")} {log.entityId}</p>}
                          </div>
                        </td>
                      </tr>
                    )}
                  </>
                );
              })}
            </tbody>
          </table>
        </div>

        {filtered.length === 0 && (
          <div className="py-16 text-center text-muted-foreground">
            <Shield className="w-12 h-12 mx-auto mb-3 opacity-20" />
            <p className="text-sm">{t("لا توجد سجلات مطابقة", "No matching records")}</p>
          </div>
        )}

        {hasMore && (
          <div className="p-4 text-center border-t border-border">
            <button onClick={() => setPage(p => p + 1)} className="btn-outline text-sm py-2 px-6">
              {t(`تحميل المزيد (${filtered.length - paginated.length} سجل)`, `Load More (${filtered.length - paginated.length} records)`)}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
