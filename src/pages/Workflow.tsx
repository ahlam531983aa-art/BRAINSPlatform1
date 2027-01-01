
import { useState } from "react";
import {
  GitBranch, Plus, Trash2, X, Check, Play, Pause, CheckCircle,
  Clock, AlertCircle, Timer, Users, Calendar, ArrowRight,
  ChevronDown, ChevronUp, Zap
} from "lucide-react";
import { useApp } from "@/contexts/AppContext";
import { STORAGE_KEYS } from "@/constants";

interface WorkflowTask {
  id: string;
  title: string;
  description?: string;
  assignee: string;
  dueDate: string;
  status: "pending" | "in_progress" | "completed" | "overdue" | "approved" | "rejected";
  priority: "low" | "medium" | "high" | "urgent";
  requiresApproval: boolean;
  approver?: string;
  timerDays?: number;
  completedAt?: string;
  notes?: string;
}

interface AutoRule {
  id: string;
  trigger: string;
  action: string;
  enabled: boolean;
}

interface Workflow {
  id: string;
  nameAr: string;
  nameEn: string;
  type: string;
  status: string;
  createdAt: string;
  updatedAt?: string;
  description?: string;
  tasks: WorkflowTask[];
  progress: number;
  initiator: string;
  priority: string;
  autoRules?: AutoRule[];
  tags?: string[];
}

const TYPE_CONFIG: Record<string, { ar: string; en: string; icon: string; color: string }> = {
  membership: { ar: "عضويات", en: "Memberships", icon: "👥", color: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400" },
  research: { ar: "أبحاث", en: "Research", icon: "📚", color: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400" },
  event: { ar: "فعاليات", en: "Events", icon: "📅", color: "bg-teal-100 text-teal-700 dark:bg-teal-900/30 dark:text-teal-400" },
  course: { ar: "دورات", en: "Courses", icon: "🎓", color: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400" },
  award: { ar: "جوائز", en: "Awards", icon: "🏆", color: "bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400" },
  financial: { ar: "مالية", en: "Financial", icon: "💰", color: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400" },
  general: { ar: "عام", en: "General", icon: "⚙️", color: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300" },
};

const STATUS_CONFIG: Record<string, { ar: string; en: string; color: string }> = {
  active: { ar: "نشط", en: "Active", color: "status-active" },
  paused: { ar: "موقوف", en: "Paused", color: "status-pending" },
  completed: { ar: "مكتمل", en: "Completed", color: "status-active" },
  draft: { ar: "مسودة", en: "Draft", color: "status-inactive" },
};

const TASK_STATUS: Record<string, { ar: string; en: string; cls: string }> = {
  pending: { ar: "معلقة", en: "Pending", cls: "text-muted-foreground bg-muted" },
  in_progress: { ar: "جارية", en: "In Progress", cls: "text-blue-700 bg-blue-100 dark:text-blue-400 dark:bg-blue-900/30" },
  completed: { ar: "مكتملة", en: "Completed", cls: "text-emerald-700 bg-emerald-100 dark:text-emerald-400 dark:bg-emerald-900/30" },
  overdue: { ar: "متأخرة", en: "Overdue", cls: "text-red-700 bg-red-100 dark:text-red-400 dark:bg-red-900/30" },
  approved: { ar: "معتمدة", en: "Approved", cls: "text-emerald-700 bg-emerald-100 dark:text-emerald-400 dark:bg-emerald-900/30" },
  rejected: { ar: "مرفوضة", en: "Rejected", cls: "text-red-700 bg-red-100 dark:text-red-400 dark:bg-red-900/30" },
};

const PRIORITY_CONFIG: Record<string, { ar: string; en: string; color: string; dot: string }> = {
  low: { ar: "منخفضة", en: "Low", color: "text-muted-foreground", dot: "bg-gray-400" },
  medium: { ar: "متوسطة", en: "Medium", color: "text-blue-600", dot: "bg-blue-500" },
  high: { ar: "عالية", en: "High", color: "text-amber-600", dot: "bg-amber-500" },
  urgent: { ar: "عاجلة", en: "Urgent", color: "text-red-600", dot: "bg-red-500" },
};

// Safe accessor helpers
const getType = (t: string) => TYPE_CONFIG[t] || TYPE_CONFIG.general;
const getStatus = (s: string) => STATUS_CONFIG[s] || STATUS_CONFIG.draft;
const getTaskSt = (s: string) => TASK_STATUS[s] || TASK_STATUS.pending;
const getPriority = (p: string) => PRIORITY_CONFIG[p] || PRIORITY_CONFIG.medium;

const DEFAULT_WORKFLOWS: Workflow[] = [
  {
    id: "w1", nameAr: "اعتماد طلب العضوية الجديدة", nameEn: "New Membership Approval",
    type: "membership", status: "active", createdAt: "2026-01-01", initiator: "إدارة العضويات",
    description: "مسار اعتماد طلبات العضوية الجديدة بمراحل تحقق ومراجعة متعددة", priority: "high",
    progress: 66, tags: ["عضوية", "اعتماد"],
    autoRules: [
      { id: "r1", trigger: "تأخر أكثر من 3 أيام", action: "إرسال تنبيه تلقائي للمسؤول", enabled: true },
      { id: "r2", trigger: "اكتمال مرحلة التحقق", action: "الانتقال تلقائياً للمرحلة التالية", enabled: true },
    ],
    tasks: [
      { id: "t1", title: "مراجعة وثائق الطلب", assignee: "مسؤول العضويات", dueDate: "2026-07-05", status: "completed", priority: "high", requiresApproval: false, completedAt: "2026-07-04" },
      { id: "t2", title: "التحقق من البيانات والمؤهلات", assignee: "لجنة العضويات", dueDate: "2026-07-08", status: "completed", priority: "medium", requiresApproval: false },
      { id: "t3", title: "اعتماد الطلب من رئيس اللجنة", assignee: "رئيس لجنة العضويات", dueDate: "2026-08-10", status: "in_progress", priority: "high", requiresApproval: true, approver: "رئيسة الجمعية", timerDays: 3 },
      { id: "t4", title: "إصدار بطاقة العضوية", assignee: "إدارة المنصة", dueDate: "2026-08-12", status: "pending", priority: "medium", requiresApproval: false },
    ]
  },
  {
    id: "w2", nameAr: "مسار اعتماد البحث العلمي", nameEn: "Scientific Research Approval",
    type: "research", status: "active", createdAt: "2026-02-15", initiator: "اللجنة العلمية",
    description: "مسار شامل لمراجعة واعتماد الأبحاث العلمية بالتحكيم المزدوج", priority: "high",
    progress: 40, tags: ["بحث", "تحكيم"],
    autoRules: [
      { id: "r3", trigger: "تقديم بحث جديد", action: "إشعار تلقائي للمحكمين", enabled: true },
    ],
    tasks: [
      { id: "t5", title: "المراجعة الأولية", assignee: "سكرتارية اللجنة العلمية", dueDate: "2026-07-05", status: "completed", priority: "medium", requiresApproval: false },
      { id: "t6", title: "التحكيم العلمي المزدوج", assignee: "هيئة التحكيم", dueDate: "2026-08-20", status: "in_progress", priority: "high", requiresApproval: true, approver: "رئيس اللجنة العلمية", timerDays: 14 },
      { id: "t7", title: "اتخاذ القرار النهائي", assignee: "رئيس اللجنة العلمية", dueDate: "2026-08-25", status: "pending", priority: "high", requiresApproval: true },
    ]
  },
  {
    id: "w3", nameAr: "تنظيم وتنفيذ فعالية", nameEn: "Event Organization",
    type: "event", status: "completed", createdAt: "2026-05-01", initiator: "لجنة الفعاليات",
    description: "مسار تنظيم فعاليات ومؤتمرات الجمعية", priority: "medium",
    progress: 100, tags: ["فعالية"],
    tasks: [
      { id: "t10", title: "إقرار الميزانية", assignee: "اللجنة المالية", dueDate: "2026-05-10", status: "completed", priority: "high", requiresApproval: true, approver: "رئيسة الجمعية" },
      { id: "t11", title: "حجز المكان", assignee: "لجنة التنظيم", dueDate: "2026-05-15", status: "completed", priority: "medium", requiresApproval: false },
      { id: "t12", title: "إرسال الدعوات", assignee: "العلاقات العامة", dueDate: "2026-05-20", status: "completed", priority: "medium", requiresApproval: false },
    ]
  },
];

function getWorkflows(): Workflow[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.WORKFLOWS_DATA);
    if (stored) {
      const parsed = JSON.parse(stored);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
    localStorage.setItem(STORAGE_KEYS.WORKFLOWS_DATA, JSON.stringify(DEFAULT_WORKFLOWS));
    return DEFAULT_WORKFLOWS;
  } catch {
    return DEFAULT_WORKFLOWS;
  }
}

function saveWorkflows(data: Workflow[]) {
  try {
    localStorage.setItem(STORAGE_KEYS.WORKFLOWS_DATA, JSON.stringify(data));
    window.dispatchEvent(new Event("brains_data_changed"));
  } catch {}
}

function calcProgress(tasks: WorkflowTask[]) {
  if (!tasks.length) return 0;
  const done = tasks.filter(t => t.status === "completed" || t.status === "approved").length;
  return Math.round((done / tasks.length) * 100);
}

function isOverdue(task: WorkflowTask) {
  if (task.status === "completed" || task.status === "approved") return false;
  return new Date(task.dueDate) < new Date();
}

export default function WorkflowPage() {
  const { t, language } = useApp();
  const [workflows, setWorkflows] = useState<Workflow[]>(() => {
    try { return getWorkflows(); } catch { return DEFAULT_WORKFLOWS; }
  });
  const [selected, setSelected] = useState<Workflow | null>(null);
  const [filterType, setFilterType] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");
  const [showForm, setShowForm] = useState(false);
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [expandedTask, setExpandedTask] = useState<string | null>(null);
  const [form, setForm] = useState<Partial<Workflow>>({ type: "general", status: "draft", tasks: [], priority: "medium" });
  const [taskForm, setTaskForm] = useState<Partial<WorkflowTask>>({ status: "pending", priority: "medium", requiresApproval: false, timerDays: 3 });

  const filtered = workflows.filter(w =>
    (filterType === "all" || w.type === filterType) &&
    (filterStatus === "all" || w.status === filterStatus)
  );

  const stats = {
    total: workflows.length,
    active: workflows.filter(w => w.status === "active").length,
    completed: workflows.filter(w => w.status === "completed").length,
    overdueTasks: workflows.reduce((sum, w) => sum + (w.tasks || []).filter(t => isOverdue(t)).length, 0),
  };

  const updateTaskStatus = (wfId: string, taskId: string, newStatus: WorkflowTask["status"]) => {
    const updated = workflows.map(w => {
      if (w.id !== wfId) return w;
      const tasks = (w.tasks || []).map(task => {
        if (task.id !== taskId) return task;
        return { ...task, status: newStatus, ...(newStatus === "completed" || newStatus === "approved" ? { completedAt: new Date().toISOString() } : {}) };
      });
      const allDone = tasks.every(t => t.status === "completed" || t.status === "approved" || t.status === "rejected");
      const progress = calcProgress(tasks);
      const wfStatus = allDone ? "completed" : w.status === "draft" ? "active" : w.status;
      return { ...w, tasks, progress, status: wfStatus, updatedAt: new Date().toISOString() };
    });
    setWorkflows(updated); saveWorkflows(updated);
    if (selected?.id === wfId) setSelected(updated.find(w => w.id === wfId) || null);
  };

  const approveTask = (wfId: string, taskId: string, approved: boolean) => {
    updateTaskStatus(wfId, taskId, approved ? "approved" : "rejected");
    if (approved) {
      const wf = workflows.find(w => w.id === wfId);
      if (wf) {
        const taskIdx = (wf.tasks || []).findIndex(t => t.id === taskId);
        const nextTask = (wf.tasks || [])[taskIdx + 1];
        if (nextTask && nextTask.status === "pending") {
          setTimeout(() => updateTaskStatus(wfId, nextTask.id, "in_progress"), 500);
        }
      }
    }
  };

  const addTask = () => {
    if (!taskForm.title?.trim() || !selected) return;
    const newTask: WorkflowTask = {
      id: `t_${Date.now()}`,
      title: taskForm.title,
      description: taskForm.description,
      assignee: taskForm.assignee || "",
      dueDate: taskForm.dueDate || new Date().toISOString().split("T")[0],
      status: "pending",
      priority: (taskForm.priority as any) || "medium",
      requiresApproval: taskForm.requiresApproval || false,
      approver: taskForm.approver,
      timerDays: taskForm.timerDays,
    };
    const updated = workflows.map(w => {
      if (w.id !== selected.id) return w;
      const tasks = [...(w.tasks || []), newTask];
      return { ...w, tasks, progress: calcProgress(tasks) };
    });
    setWorkflows(updated); saveWorkflows(updated);
    setSelected(updated.find(w => w.id === selected.id) || null);
    setShowTaskForm(false);
    setTaskForm({ status: "pending", priority: "medium", requiresApproval: false, timerDays: 3 });
  };

  const deleteTask = (wfId: string, taskId: string) => {
    const updated = workflows.map(w => {
      if (w.id !== wfId) return w;
      const tasks = (w.tasks || []).filter(t => t.id !== taskId);
      return { ...w, tasks, progress: calcProgress(tasks) };
    });
    setWorkflows(updated); saveWorkflows(updated);
    if (selected?.id === wfId) setSelected(updated.find(w => w.id === wfId) || null);
  };

  const saveNewWorkflow = () => {
    if (!form.nameAr?.trim()) return;
    const nw: Workflow = {
      id: `w_${Date.now()}`,
      nameAr: form.nameAr,
      nameEn: form.nameEn || form.nameAr,
      type: form.type || "general",
      status: "draft",
      createdAt: new Date().toISOString().split("T")[0],
      initiator: "النظام",
      description: form.description || "",
      tasks: [],
      progress: 0,
      priority: form.priority || "medium",
      tags: [],
    };
    const updated = [nw, ...workflows];
    setWorkflows(updated); saveWorkflows(updated);
    setShowForm(false);
    setSelected(nw);
  };

  const deleteWorkflow = (id: string) => {
    if (!confirm(t("حذف هذا المسار؟", "Delete this workflow?"))) return;
    const updated = workflows.filter(w => w.id !== id);
    setWorkflows(updated); saveWorkflows(updated);
    if (selected?.id === id) setSelected(null);
  };

  const toggleAutoRule = (wfId: string, ruleId: string) => {
    const updated = workflows.map(w => {
      if (w.id !== wfId) return w;
      return { ...w, autoRules: (w.autoRules || []).map(r => r.id === ruleId ? { ...r, enabled: !r.enabled } : r) };
    });
    setWorkflows(updated); saveWorkflows(updated);
    if (selected?.id === wfId) setSelected(updated.find(w => w.id === wfId) || null);
  };

  return (
    <div className="space-y-6 animate-slide-in">
      <div className="page-header flex flex-col sm:flex-row sm:items-center gap-4">
        <div>
          <h1 className="section-title flex items-center gap-2"><GitBranch className="w-6 h-6 text-primary" />{t("محرك سير العمل والموافقات", "Workflow & Approval Engine")}</h1>
          <p className="section-subtitle">{t("مسارات عمل مرئية مع موافقات تلقائية ومؤقتات وإشعارات عند التأخر", "Visual workflows with auto approvals, timers and delay notifications")}</p>
        </div>
        <button onClick={() => { setForm({ type: "general", status: "draft", tasks: [], priority: "medium" }); setShowForm(true); }}
                className="btn-primary text-sm py-2 gap-1 sm:ms-auto"><Plus className="w-4 h-4" />{t("مسار جديد", "New Workflow")}</button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { icon: GitBranch, label: t("إجمالي المسارات", "Total Workflows"), value: stats.total, color: "text-blue-600", bg: "bg-blue-500/10" },
          { icon: Play, label: t("مسارات نشطة", "Active"), value: stats.active, color: "text-emerald-600", bg: "bg-emerald-500/10" },
          { icon: CheckCircle, label: t("مكتملة", "Completed"), value: stats.completed, color: "text-teal-600", bg: "bg-teal-500/10" },
          { icon: AlertCircle, label: t("مهام متأخرة", "Overdue Tasks"), value: stats.overdueTasks, color: "text-red-600", bg: "bg-red-500/10" },
        ].map(s => (
          <div key={s.label} className="stat-card">
            <div className={`w-11 h-11 rounded-xl ${s.bg} flex items-center justify-center mb-3`}><s.icon className={`w-5 h-5 ${s.color}`} /></div>
            <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
            <p className="text-xs text-muted-foreground">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-2">
        <select value={filterType} onChange={e => setFilterType(e.target.value)} className="form-input py-2 text-sm w-auto">
          <option value="all">{t("جميع الأنواع", "All Types")}</option>
          {Object.entries(TYPE_CONFIG).map(([k, v]) => <option key={k} value={k}>{t(v.ar, v.en)}</option>)}
        </select>
        <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} className="form-input py-2 text-sm w-auto">
          <option value="all">{t("جميع الحالات", "All Status")}</option>
          {Object.entries(STATUS_CONFIG).map(([k, v]) => <option key={k} value={k}>{t(v.ar, v.en)}</option>)}
        </select>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="space-y-3">
          <h3 className="font-semibold text-foreground text-sm flex items-center gap-2">
            <GitBranch className="w-4 h-4 text-primary" />{t("مسارات العمل", "Workflows")} ({filtered.length})
          </h3>
          {filtered.map(wf => {
            const sc = getStatus(wf.status);
            const tc = getType(wf.type);
            const overdueCount = (wf.tasks || []).filter(t => isOverdue(t)).length;
            return (
              <div key={wf.id} onClick={() => setSelected(wf)}
                   className={`rounded-2xl border p-4 cursor-pointer transition-all ${selected?.id === wf.id ? "border-primary bg-primary/5 shadow-lg shadow-primary/5" : "border-border bg-card hover:border-primary/30"}`}>
                <div className="flex items-start justify-between mb-2">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 mb-1">
                      <span className="text-base">{tc.icon}</span>
                      <h4 className="font-semibold text-foreground text-sm truncate">{language === "ar" ? wf.nameAr : wf.nameEn}</h4>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className={`badge text-[10px] ${sc.color}`}>{t(sc.ar, sc.en)}</span>
                      <span className={`badge text-[10px] ${tc.color}`}>{t(tc.ar, tc.en)}</span>
                      {overdueCount > 0 && <span className="badge text-[10px] bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400">⚠ {overdueCount}</span>}
                    </div>
                  </div>
                  <button onClick={e => { e.stopPropagation(); deleteWorkflow(wf.id); }} className="p-1 text-muted-foreground hover:text-destructive shrink-0 ms-1">
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
                <div className="w-full bg-muted rounded-full h-1.5 mb-1.5">
                  <div className={`h-1.5 rounded-full transition-all ${wf.progress === 100 ? "bg-emerald-500" : "bg-primary"}`} style={{ width: `${wf.progress}%` }} />
                </div>
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>{(wf.tasks || []).filter(t => t.status === "completed" || t.status === "approved").length}/{(wf.tasks || []).length} {t("مهمة", "tasks")}</span>
                  <span className="font-semibold text-foreground">{wf.progress}%</span>
                </div>
              </div>
            );
          })}
          {filtered.length === 0 && (
            <div className="text-center py-10 text-muted-foreground">
              <GitBranch className="w-10 h-10 mx-auto mb-2 opacity-20" />
              <p className="text-sm">{t("لا توجد مسارات", "No workflows found")}</p>
            </div>
          )}
        </div>

        <div className="lg:col-span-2">
          {selected ? (
            <div className="rounded-2xl border border-border bg-card p-5 space-y-5">
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xl">{getType(selected.type).icon}</span>
                    <h3 className="font-bold text-foreground">{language === "ar" ? selected.nameAr : selected.nameEn}</h3>
                  </div>
                  {selected.description && <p className="text-xs text-muted-foreground">{selected.description}</p>}
                  {selected.tags && selected.tags.length > 0 && (
                    <div className="flex gap-1 mt-1.5">
                      {selected.tags.map(tag => <span key={tag} className="badge bg-muted text-muted-foreground text-[10px]">#{tag}</span>)}
                    </div>
                  )}
                </div>
                <button onClick={() => setShowTaskForm(true)} className="btn-primary text-xs py-2 px-3 gap-1">
                  <Plus className="w-3.5 h-3.5" />{t("مهمة", "Task")}
                </button>
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1.5">
                  <span className="text-muted-foreground font-medium">{t("تقدم المسار", "Workflow Progress")}</span>
                  <span className="font-bold text-foreground">{selected.progress}%</span>
                </div>
                <div className="w-full bg-muted rounded-full h-2.5">
                  <div className={`h-2.5 rounded-full transition-all duration-500 ${selected.progress === 100 ? "bg-emerald-500" : "bg-gradient-to-r from-primary to-teal-500"}`}
                       style={{ width: `${selected.progress}%` }} />
                </div>
              </div>

              <div className="space-y-3">
                <h4 className="text-sm font-semibold text-foreground">{t("مراحل سير العمل", "Workflow Stages")}</h4>
                {(selected.tasks || []).map((task, i) => {
                  const isLate = isOverdue(task);
                  const ts = getTaskSt(task.status);
                  const pr = getPriority(task.priority);
                  const isExpanded = expandedTask === task.id;
                  return (
                    <div key={task.id}>
                      {i > 0 && (
                        <div className="flex justify-center my-1">
                          <ArrowRight className={`w-4 h-4 rotate-90 ${task.status === "completed" || task.status === "approved" ? "text-emerald-500" : "text-muted-foreground"}`} />
                        </div>
                      )}
                      <div className={`rounded-xl border ${isLate ? "border-red-400/50 bg-red-500/5" : task.status === "completed" || task.status === "approved" ? "border-emerald-400/30 bg-emerald-500/5" : task.status === "in_progress" ? "border-primary/30 bg-primary/5" : "border-border"} transition-all`}>
                        <div className="flex items-center gap-3 p-3 cursor-pointer" onClick={() => setExpandedTask(isExpanded ? null : task.id)}>
                          <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${task.status === "completed" || task.status === "approved" ? "bg-emerald-500 text-white" : task.status === "in_progress" ? "bg-primary text-white" : task.status === "rejected" ? "bg-red-500 text-white" : "bg-muted text-muted-foreground"}`}>
                            {task.status === "completed" || task.status === "approved" ? <Check className="w-3.5 h-3.5" /> : task.status === "rejected" ? <X className="w-3.5 h-3.5" /> : i + 1}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <p className="text-sm font-semibold text-foreground">{task.title}</p>
                              {isLate && <span className="badge text-[9px] bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400">⚠ {t("متأخر", "Late")}</span>}
                              {task.requiresApproval && <span className="badge text-[9px] bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400">✓ {t("يحتاج موافقة", "Needs Approval")}</span>}
                            </div>
                            <div className="flex items-center gap-2 mt-0.5 text-xs text-muted-foreground flex-wrap">
                              <Users className="w-3 h-3" /><span>{task.assignee}</span>
                              <Calendar className="w-3 h-3 ms-1" /><span className={isLate ? "text-red-500 font-semibold" : ""}>{task.dueDate}</span>
                              {task.timerDays && <><Timer className="w-3 h-3 ms-1" /><span>{task.timerDays} {t("أيام", "days")}</span></>}
                            </div>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <div className={`w-2 h-2 rounded-full ${pr.dot}`} />
                            <span className={`badge text-[10px] ${ts.cls}`}>{t(ts.ar, ts.en)}</span>
                            {isExpanded ? <ChevronUp className="w-3.5 h-3.5 text-muted-foreground" /> : <ChevronDown className="w-3.5 h-3.5 text-muted-foreground" />}
                          </div>
                        </div>

                        {isExpanded && (
                          <div className="px-3 pb-3 space-y-3 border-t border-border/50 pt-3">
                            {task.description && <p className="text-xs text-muted-foreground">{task.description}</p>}
                            {task.approver && <p className="text-xs text-foreground"><span className="text-muted-foreground">{t("المعتمد:", "Approver:")} </span>{task.approver}</p>}
                            {task.completedAt && <p className="text-xs text-emerald-600">✓ {t("اكتملت:", "Completed:")} {new Date(task.completedAt).toLocaleDateString()}</p>}
                            <div className="flex flex-wrap gap-2">
                              <select value={task.status}
                                      onChange={e => updateTaskStatus(selected.id, task.id, e.target.value as WorkflowTask["status"])}
                                      className="text-xs font-medium px-2 py-1.5 rounded-lg border border-border bg-card cursor-pointer">
                                {Object.entries(TASK_STATUS).map(([k, v]) => <option key={k} value={k}>{t(v.ar, v.en)}</option>)}
                              </select>
                              {task.requiresApproval && task.status === "in_progress" && (
                                <>
                                  <button onClick={() => approveTask(selected.id, task.id, true)}
                                          className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-500/10 text-emerald-600 text-xs hover:bg-emerald-500/20 font-semibold">
                                    <Check className="w-3 h-3" />{t("اعتماد", "Approve")}
                                  </button>
                                  <button onClick={() => approveTask(selected.id, task.id, false)}
                                          className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-red-500/10 text-red-500 text-xs hover:bg-red-500/20 font-semibold">
                                    <X className="w-3 h-3" />{t("رفض", "Reject")}
                                  </button>
                                </>
                              )}
                              <button onClick={() => deleteTask(selected.id, task.id)}
                                      className="flex items-center gap-1 px-2 py-1.5 rounded-lg hover:bg-red-500/10 text-muted-foreground hover:text-red-500 text-xs">
                                <Trash2 className="w-3 h-3" />
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
                {(selected.tasks || []).length === 0 && (
                  <div className="text-center py-8 text-muted-foreground border-2 border-dashed border-border rounded-2xl">
                    <GitBranch className="w-8 h-8 mx-auto mb-2 opacity-30" />
                    <p className="text-sm">{t("لا توجد مهام — أضف مهمة لبدء المسار", "No tasks — add a task to start workflow")}</p>
                  </div>
                )}
              </div>

              {selected.autoRules && selected.autoRules.length > 0 && (
                <div>
                  <h4 className="text-sm font-semibold text-foreground mb-2 flex items-center gap-2">
                    <Zap className="w-4 h-4 text-amber-500" />{t("قواعد الموافقة التلقائية", "Auto Approval Rules")}
                  </h4>
                  <div className="space-y-2">
                    {selected.autoRules.map(rule => (
                      <div key={rule.id} className="flex items-center justify-between p-3 rounded-xl border border-border bg-muted/20 text-xs">
                        <div>
                          <p className="font-semibold text-foreground">{t("عند:", "When:")} {rule.trigger}</p>
                          <p className="text-muted-foreground">{t("إجراء:", "Action:")} {rule.action}</p>
                        </div>
                        <button onClick={() => toggleAutoRule(selected.id, rule.id)}
                                className={`w-10 h-5 rounded-full transition-colors relative shrink-0 ${rule.enabled ? "bg-primary" : "bg-muted"}`}>
                          <div className={`w-3.5 h-3.5 bg-white rounded-full absolute top-0.5 shadow transition-all ${rule.enabled ? "end-0.5" : "start-0.5"}`} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-border bg-card p-12 text-center text-muted-foreground">
              <GitBranch className="w-12 h-12 mx-auto mb-3 opacity-20" />
              <p className="font-semibold text-foreground text-sm mb-1">{t("اختر مساراً لعرض تفاصيله", "Select a workflow to view details")}</p>
              <p className="text-xs">{t("أو أنشئ مساراً جديداً من الزر أعلاه", "Or create a new workflow from the button above")}</p>
            </div>
          )}
        </div>
      </div>

      {showTaskForm && selected && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-card rounded-2xl border border-border p-6 w-full max-w-md shadow-2xl animate-slide-in">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-foreground">{t("إضافة مرحلة / مهمة", "Add Stage / Task")}</h3>
              <button onClick={() => setShowTaskForm(false)}><X className="w-4 h-4 text-muted-foreground" /></button>
            </div>
            <div className="space-y-3">
              <div><label className="block text-xs font-semibold mb-1 text-foreground">{t("عنوان المهمة", "Task Title")} *</label><input type="text" value={taskForm.title || ""} onChange={e => setTaskForm(f => ({ ...f, title: e.target.value }))} className="form-input text-sm" /></div>
              <div><label className="block text-xs font-semibold mb-1 text-foreground">{t("الوصف", "Description")}</label><textarea value={taskForm.description || ""} onChange={e => setTaskForm(f => ({ ...f, description: e.target.value }))} className="form-input resize-none h-16 text-sm" /></div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="block text-xs font-semibold mb-1 text-foreground">{t("المسؤول", "Assignee")}</label><input type="text" value={taskForm.assignee || ""} onChange={e => setTaskForm(f => ({ ...f, assignee: e.target.value }))} className="form-input text-sm" /></div>
                <div><label className="block text-xs font-semibold mb-1 text-foreground">{t("الموعد النهائي", "Due Date")}</label><input type="date" value={taskForm.dueDate || ""} onChange={e => setTaskForm(f => ({ ...f, dueDate: e.target.value }))} className="form-input text-sm" /></div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="block text-xs font-semibold mb-1 text-foreground">{t("الأولوية", "Priority")}</label>
                  <select value={taskForm.priority || "medium"} onChange={e => setTaskForm(f => ({ ...f, priority: e.target.value as any }))} className="form-input text-sm">
                    {Object.entries(PRIORITY_CONFIG).map(([k, v]) => <option key={k} value={k}>{t(v.ar, v.en)}</option>)}
                  </select></div>
                <div><label className="block text-xs font-semibold mb-1 text-foreground">{t("مهلة التنبيه (أيام)", "Alert Timer (days)")}</label><input type="number" value={taskForm.timerDays || 3} onChange={e => setTaskForm(f => ({ ...f, timerDays: Number(e.target.value) }))} className="form-input text-sm" min={1} /></div>
              </div>
              <div className="flex items-center justify-between p-3 rounded-xl border border-border">
                <div>
                  <p className="text-sm font-semibold text-foreground">{t("يتطلب موافقة رسمية", "Requires Formal Approval")}</p>
                </div>
                <button onClick={() => setTaskForm(f => ({ ...f, requiresApproval: !f.requiresApproval }))}
                        className={`w-11 h-6 rounded-full transition-colors relative ${taskForm.requiresApproval ? "bg-primary" : "bg-muted"}`}>
                  <div className={`w-4 h-4 bg-white rounded-full absolute top-1 shadow transition-all ${taskForm.requiresApproval ? "end-1" : "start-1"}`} />
                </button>
              </div>
              {taskForm.requiresApproval && (
                <div><label className="block text-xs font-semibold mb-1 text-foreground">{t("المعتمِد", "Approver")}</label><input type="text" value={taskForm.approver || ""} onChange={e => setTaskForm(f => ({ ...f, approver: e.target.value }))} className="form-input text-sm" placeholder={t("رئيسة الجمعية", "Society President")} /></div>
              )}
            </div>
            <div className="flex gap-3 mt-4">
              <button onClick={() => setShowTaskForm(false)} className="btn-outline flex-1">{t("إلغاء", "Cancel")}</button>
              <button onClick={addTask} className="btn-primary flex-1 gap-2"><Check className="w-4 h-4" />{t("إضافة المرحلة", "Add Stage")}</button>
            </div>
          </div>
        </div>
      )}

      {showForm && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-card rounded-2xl border border-border p-6 w-full max-w-md shadow-2xl animate-slide-in">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-foreground">{t("مسار عمل جديد", "New Workflow")}</h3>
              <button onClick={() => setShowForm(false)}><X className="w-4 h-4 text-muted-foreground" /></button>
            </div>
            <div className="space-y-3">
              <div><label className="block text-xs font-semibold mb-1 text-foreground">{t("الاسم بالعربية", "Arabic Name")} *</label><input dir="rtl" type="text" value={form.nameAr || ""} onChange={e => setForm(f => ({ ...f, nameAr: e.target.value }))} className="form-input text-sm" /></div>
              <div><label className="block text-xs font-semibold mb-1 text-foreground">{t("الاسم بالإنجليزية", "English Name")}</label><input dir="ltr" type="text" value={form.nameEn || ""} onChange={e => setForm(f => ({ ...f, nameEn: e.target.value }))} className="form-input text-sm" /></div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="block text-xs font-semibold mb-1 text-foreground">{t("النوع", "Type")}</label>
                  <select value={form.type || "general"} onChange={e => setForm(f => ({ ...f, type: e.target.value }))} className="form-input text-sm">
                    {Object.entries(TYPE_CONFIG).map(([k, v]) => <option key={k} value={k}>{t(v.ar, v.en)}</option>)}
                  </select></div>
                <div><label className="block text-xs font-semibold mb-1 text-foreground">{t("الأولوية", "Priority")}</label>
                  <select value={form.priority || "medium"} onChange={e => setForm(f => ({ ...f, priority: e.target.value }))} className="form-input text-sm">
                    {Object.entries(PRIORITY_CONFIG).map(([k, v]) => <option key={k} value={k}>{t(v.ar, v.en)}</option>)}
                  </select></div>
              </div>
              <div><label className="block text-xs font-semibold mb-1 text-foreground">{t("الوصف", "Description")}</label><textarea value={form.description || ""} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} className="form-input resize-none h-16 text-sm" /></div>
            </div>
            <div className="flex gap-3 mt-4">
              <button onClick={() => setShowForm(false)} className="btn-outline flex-1">{t("إلغاء", "Cancel")}</button>
              <button onClick={saveNewWorkflow} className="btn-primary flex-1 gap-2"><Check className="w-4 h-4" />{t("إنشاء المسار", "Create Workflow")}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
