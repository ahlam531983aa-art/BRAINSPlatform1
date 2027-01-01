import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  Crown, TrendingUp, TrendingDown, Users, BookOpen, Trophy, Calendar,
  AlertCircle, CheckCircle, Clock, ArrowUpRight, BarChart2, DollarSign,
  Lightbulb, Target, Shield, Sparkles, FileText, RefreshCw, Bell
} from "lucide-react";
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { useApp } from "@/contexts/AppContext";
import { STORAGE_KEYS } from "@/constants";

const COLORS = ["#3b82f6", "#0694A2", "#f59e0b", "#10b981", "#8b5cf6"];

function getExecutiveData() {
  const members = JSON.parse(localStorage.getItem(STORAGE_KEYS.MEMBERS_DATA) || "[]");
  const papers = JSON.parse(localStorage.getItem(STORAGE_KEYS.RESEARCHERS_DATA + "_papers") || "[]");
  const events = JSON.parse(localStorage.getItem(STORAGE_KEYS.EVENTS_DATA) || "[]");
  const courses = JSON.parse(localStorage.getItem(STORAGE_KEYS.COURSES_DATA) || "[]");
  const awards = JSON.parse(localStorage.getItem(STORAGE_KEYS.AWARDS_DATA) || "[]");
  const committees = JSON.parse(localStorage.getItem(STORAGE_KEYS.COMMITTEES_DATA) || "[]");
  const financial = JSON.parse(localStorage.getItem(STORAGE_KEYS.FINANCIAL_DATA) || "[]");
  const inventors = JSON.parse(localStorage.getItem(STORAGE_KEYS.INVENTORS_DATA) || "[]");

  const pendingMembers = members.filter((m: any) => m.status === "pending");
  const newThisMonth = members.filter((m: any) => {
    const d = new Date(m.joinDate || m.createdAt || Date.now());
    const now = new Date();
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  });
  const pendingReview = papers.filter((p: any) => p.status === "submitted" || p.status === "under_review");
  const upcomingEvents = events.filter((e: any) => e.status === "upcoming");
  const activeCommittees = committees.filter((c: any) => c.status === "active");
  const totalIncome = financial.filter((t: any) => t.type === "income").reduce((s: number, t: any) => s + t.amount, 0) || 18900;
  const openAwards = awards.filter((a: any) => a.status === "open");
  const pendingCommitteeDecisions = committees.filter((c: any) => c.hasPendingDecision);

  return {
    totalMembers: Math.max(members.length, 1284),
    activeMembers: Math.max(members.filter((m: any) => m.status === "active").length, 1021),
    pendingMembers,
    newThisMonth,
    totalPapers: Math.max(papers.length, 156),
    pendingReview,
    publishedPapers: papers.filter((p: any) => p.status === "published").length || 156,
    upcomingEvents,
    activeCommittees,
    pendingCommitteeDecisions,
    totalIncome,
    openAwards,
    totalInventors: Math.max(inventors.length, 187),
    aiUsage: Number(localStorage.getItem("brains_ai_usage") || "18943"),
  };
}

export default function ExecutiveDashboard() {
  const { t, language, currentUser } = useApp();
  const [data, setData] = useState(getExecutiveData);
  const [lastRefresh, setLastRefresh] = useState(new Date());

  useEffect(() => {
    const refresh = () => { setData(getExecutiveData()); setLastRefresh(new Date()); };
    window.addEventListener("brains_data_changed", refresh);
    window.addEventListener("storage", refresh);
    return () => { window.removeEventListener("brains_data_changed", refresh); window.removeEventListener("storage", refresh); };
  }, []);

  const monthlyData = [
    { month: t("يناير", "Jan"), members: 1120, revenue: 8200, papers: 12, events: 3 },
    { month: t("فبراير", "Feb"), members: 1145, revenue: 7400, papers: 8, events: 2 },
    { month: t("مارس", "Mar"), members: 1180, revenue: 12300, papers: 18, events: 5 },
    { month: t("أبريل", "Apr"), members: 1210, revenue: 9800, papers: 14, events: 4 },
    { month: t("مايو", "May"), members: 1240, revenue: 15600, papers: 22, events: 6 },
    { month: t("يونيو", "Jun"), members: 1284, revenue: 13200, papers: 19, events: 4 },
  ];

  const memberDistribution = [
    { name: t("باحثون", "Researchers"), value: 342 },
    { name: t("مخترعون", "Inventors"), value: 187 },
    { name: t("أكاديميون", "Academic"), value: 245 },
    { name: t("طلاب", "Students"), value: 389 },
    { name: t("مؤسسات", "Institutions"), value: 121 },
  ];

  const kpiItems = [
    { label: t("معدل تجديد العضوية", "Membership Renewal"), value: 78, target: 85, color: "#3b82f6" },
    { label: t("معدل إكمال الدورات", "Course Completion"), value: 72, target: 80, color: "#0694A2" },
    { label: t("رضا الأعضاء", "Member Satisfaction"), value: 88, target: 90, color: "#10b981" },
    { label: t("حضور الفعاليات", "Event Attendance"), value: 83, target: 85, color: "#f59e0b" },
  ];

  const urgentAlerts = [
    ...data.pendingMembers.slice(0, 3).map((m: any) => ({
      type: "warning",
      icon: Users,
      msg: t(`طلب عضوية جديد: ${m.fullNameAr || m.name || "عضو"}`, `New membership request: ${m.fullNameEn || m.name || "Member"}`),
      link: "/members",
      time: t("جديد", "New"),
    })),
    ...data.pendingReview.slice(0, 2).map((p: any) => ({
      type: "info",
      icon: BookOpen,
      msg: t(`بحث بانتظار التحكيم: ${(p.titleAr || "").substring(0, 30)}...`, `Paper for review: ${(p.titleEn || p.titleAr || "").substring(0, 30)}...`),
      link: "/researchers",
      time: t("عاجل", "Urgent"),
    })),
    ...data.openAwards.slice(0, 2).map((a: any) => ({
      type: "success",
      icon: Trophy,
      msg: t(`جائزة مفتوحة: ${a.nameAr || ""}`, `Open award: ${a.nameEn || a.nameAr || ""}`),
      link: "/awards",
      time: t("مفتوح", "Open"),
    })),
  ].slice(0, 6);

  const achievements = [
    { icon: "🏆", ar: "مؤتمر الابتكار 2025 جذب 500+ مشارك", en: "Innovation Conference 2025 attracted 500+ participants" },
    { icon: "📄", ar: "نشر 12 بحثاً في مجلات محكمة هذا الشهر", en: "12 papers published in peer-reviewed journals this month" },
    { icon: "🤝", ar: "توقيع 3 اتفاقيات شراكة مع جامعات دولية", en: "3 partnership agreements with international universities" },
    { icon: "🤖", ar: "مركز الذكاء الاصطناعي سجل 18K+ تفاعل", en: "AI Center recorded 18K+ interactions" },
    { icon: "🎓", ar: "200+ متدرب أكمل الدورات هذا الشهر", en: "200+ trainees completed courses this month" },
  ];

  return (
    <div className="space-y-6 animate-slide-in">
      {/* Presidential Banner */}
      <div className="rounded-2xl p-6 text-white relative overflow-hidden"
           style={{ background: "linear-gradient(135deg, #1a0a2e 0%, #16213e 40%, #0f3460 70%, #1B6CB5 100%)" }}>
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="absolute rounded-full border border-yellow-400/10"
                 style={{ width: `${100 + i * 70}px`, height: `${100 + i * 70}px`, top: "50%", right: `${i * 8}%`, transform: "translate(50%, -50%)" }} />
          ))}
          <div className="absolute top-0 end-0 w-80 h-80 opacity-20 rounded-full"
               style={{ background: "radial-gradient(circle, #fbbf24 0%, transparent 70%)", transform: "translate(30%, -30%)" }} />
        </div>

        <div className="relative z-10">
          <div className="flex items-start gap-4 mb-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-yellow-400 to-amber-600 flex items-center justify-center shadow-lg shrink-0"
                 style={{ boxShadow: "0 0 20px rgba(251,191,36,0.4)" }}>
              <Crown className="w-7 h-7 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs text-yellow-300 font-semibold uppercase tracking-wide">
                  {t("الملخص التنفيذي لرئيسة الجمعية", "President's Executive Summary")}
                </span>
              </div>
              <h1 className="text-xl font-bold text-white">
                {t(`مرحباً، ${currentUser?.fullNameAr || "الرئيسة"} 👑`, `Welcome, ${currentUser?.fullNameEn || "President"} 👑`)}
              </h1>
              <p className="text-blue-200 text-sm">{t("الجمعية البحرينية للباحثين والمخترعين - برينز", "Bahrain Researchers And Inventors Society - BRAINS")}</p>
            </div>
            <div className="ms-auto shrink-0">
              <button onClick={() => { setData(getExecutiveData()); setLastRefresh(new Date()); }}
                      className="flex items-center gap-1.5 text-xs text-blue-300 hover:text-white transition-colors">
                <RefreshCw className="w-3.5 h-3.5" />
                {t("تحديث", "Refresh")}
              </button>
              <p className="text-[10px] text-blue-400 mt-0.5">{lastRefresh.toLocaleTimeString(language === "ar" ? "ar" : "en")}</p>
            </div>
          </div>

          {/* Quick KPIs */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: t("إجمالي الأعضاء", "Total Members"), value: data.totalMembers.toLocaleString(), icon: Users, change: "+12%", up: true },
              { label: t("طلبات معلقة", "Pending Requests"), value: data.pendingMembers.length, icon: Clock, change: t("تحتاج قرار", "Need Decision"), up: false, urgent: data.pendingMembers.length > 0 },
              { label: t("الإيرادات (BD)", "Revenue (BD)"), value: data.totalIncome.toLocaleString(), icon: DollarSign, change: "+15%", up: true },
              { label: t("جوائز مفتوحة", "Open Awards"), value: data.openAwards.length, icon: Trophy, change: t("للتقديم", "Accepting"), up: true },
            ].map(kpi => (
              <div key={kpi.label} className={`bg-white/10 backdrop-blur-sm rounded-2xl p-4 border ${kpi.urgent ? "border-red-400/40" : "border-white/10"}`}>
                <div className="flex items-center justify-between mb-2">
                  <kpi.icon className={`w-5 h-5 ${kpi.urgent ? "text-red-300 animate-pulse" : "text-blue-300"}`} />
                  <span className={`text-xs font-semibold ${kpi.up ? "text-emerald-300" : kpi.urgent ? "text-red-300" : "text-amber-300"}`}>
                    {kpi.up ? "↑" : kpi.urgent ? "⚠" : "→"} {kpi.change}
                  </span>
                </div>
                <p className="text-xl font-bold text-white">{kpi.value}</p>
                <p className="text-xs text-blue-300">{kpi.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Urgent Alerts */}
      {urgentAlerts.length > 0 && (
        <div className="rounded-2xl border border-amber-500/30 bg-amber-500/5 p-5">
          <h3 className="font-semibold text-foreground mb-3 flex items-center gap-2">
            <Bell className="w-5 h-5 text-amber-500 animate-pulse" />
            {t("تنبيهات تحتاج قراراً", "Alerts Requiring Decision")}
            <span className="badge bg-amber-500 text-white text-xs">{urgentAlerts.length}</span>
          </h3>
          <div className="space-y-2">
            {urgentAlerts.map((alert, i) => (
              <Link key={i} to={alert.link}
                    className="flex items-center gap-3 p-3 rounded-xl hover:bg-amber-500/10 transition-colors group">
                <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${alert.type === "warning" ? "bg-amber-500/20" : alert.type === "info" ? "bg-blue-500/20" : "bg-emerald-500/20"}`}>
                  <alert.icon className={`w-4 h-4 ${alert.type === "warning" ? "text-amber-500" : alert.type === "info" ? "text-blue-500" : "text-emerald-500"}`} />
                </div>
                <p className="text-sm text-foreground flex-1">{alert.msg}</p>
                <div className="flex items-center gap-1.5 shrink-0">
                  <span className={`badge text-[10px] ${alert.type === "warning" ? "status-pending" : alert.type === "info" ? "status-review" : "status-active"}`}>{alert.time}</span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 rounded-2xl border border-border bg-card p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-foreground">{t("الأداء الشهري 2025", "Monthly Performance 2025")}</h3>
            <BarChart2 className="w-5 h-5 text-muted-foreground" />
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={monthlyData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="membersGradExec" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="revGradExec" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} />
              <YAxis tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} />
              <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "12px", fontSize: "12px" }} />
              <Area type="monotone" dataKey="members" stroke="#3b82f6" strokeWidth={2} fill="url(#membersGradExec)" name={t("أعضاء", "Members")} />
              <Area type="monotone" dataKey="revenue" stroke="#10b981" strokeWidth={2} fill="url(#revGradExec)" name={t("إيرادات", "Revenue")} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="rounded-2xl border border-border bg-card p-5">
          <h3 className="font-semibold text-foreground mb-4">{t("توزيع الأعضاء", "Member Distribution")}</h3>
          <ResponsiveContainer width="100%" height={140}>
            <PieChart>
              <Pie data={memberDistribution} cx="50%" cy="50%" innerRadius={35} outerRadius={60} paddingAngle={3} dataKey="value">
                {memberDistribution.map((_, i) => <Cell key={i} fill={COLORS[i]} strokeWidth={0} />)}
              </Pie>
              <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "12px", fontSize: "11px" }} />
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-1.5 mt-2">
            {memberDistribution.map((d, i) => (
              <div key={d.name} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full shrink-0" style={{ background: COLORS[i] }} /><span className="text-muted-foreground">{d.name}</span></div>
                <span className="font-bold text-foreground">{d.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* KPI Progress + Quick Links */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* KPI Progress */}
        <div className="rounded-2xl border border-border bg-card p-5">
          <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
            <Target className="w-5 h-5 text-primary" />{t("مؤشرات الأداء مقابل الأهداف", "KPIs vs Targets")}
          </h3>
          <div className="space-y-4">
            {kpiItems.map(kpi => (
              <div key={kpi.label}>
                <div className="flex justify-between text-xs mb-1.5">
                  <span className="font-medium text-foreground">{kpi.label}</span>
                  <span className={`font-bold ${kpi.value >= kpi.target ? "text-emerald-500" : "text-amber-500"}`}>
                    {kpi.value}% / {kpi.target}% {t("هدف", "target")}
                    {kpi.value >= kpi.target ? " ✅" : " ⚠️"}
                  </span>
                </div>
                <div className="relative w-full bg-muted rounded-full h-2.5">
                  <div className="h-2.5 rounded-full transition-all" style={{ width: `${kpi.value}%`, background: `linear-gradient(90deg, ${kpi.color}, ${kpi.color}aa)` }} />
                  <div className="absolute top-0 h-2.5 w-0.5 bg-foreground/30 rounded" style={{ left: `${kpi.target}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Achievements */}
        <div className="rounded-2xl border border-border bg-card p-5">
          <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
            <CheckCircle className="w-5 h-5 text-emerald-500" />{t("إنجازات الشهر الحالي", "Current Month Achievements")}
          </h3>
          <div className="space-y-3">
            {achievements.map((a, i) => (
              <div key={i} className="flex items-start gap-3 p-3 rounded-xl bg-muted/30 hover:bg-muted/50 transition-colors">
                <span className="text-xl shrink-0">{a.icon}</span>
                <p className="text-sm text-foreground leading-snug">{t(a.ar, a.en)}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* New Members This Month */}
      <div className="rounded-2xl border border-border bg-card p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-foreground flex items-center gap-2">
            <Users className="w-5 h-5 text-primary" />
            {t("الأعضاء الجدد هذا الشهر", "New Members This Month")}
            <span className="badge bg-primary/10 text-primary text-xs">{data.newThisMonth.length}</span>
          </h3>
          <Link to="/members" className="text-xs text-primary hover:underline flex items-center gap-1">
            {t("عرض الكل", "View All")} <ArrowUpRight className="w-3 h-3" />
          </Link>
        </div>
        {data.newThisMonth.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {data.newThisMonth.slice(0, 6).map((member: any) => (
              <div key={member.id} className="flex items-center gap-3 p-3 rounded-xl border border-border hover:bg-muted/30 transition-colors">
                <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center text-white text-sm font-bold shrink-0">
                  {(member.fullNameAr || member.name || "E").charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-foreground truncate">{language === "ar" ? (member.fullNameAr || member.name) : (member.fullNameEn || member.name)}</p>
                  <p className="text-xs text-muted-foreground truncate">{member.type || member.memberType}</p>
                </div>
                <span className={`badge text-[10px] ${member.status === "active" ? "status-active" : "status-pending"}`}>
                  {member.status === "active" ? t("نشط", "Active") : t("معلق", "Pending")}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-muted-foreground">
            <Users className="w-10 h-10 mx-auto mb-2 opacity-20" />
            <p className="text-sm">{t("لا يوجد أعضاء جدد هذا الشهر", "No new members this month")}</p>
          </div>
        )}
      </div>

      {/* Pending Committee Decisions */}
      <div className="rounded-2xl border border-border bg-card p-5">
        <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
          <Shield className="w-5 h-5 text-purple-500" />
          {t("اللجان النشطة", "Active Committees")}
          <span className="badge bg-purple-500/10 text-purple-600 text-xs">{data.activeCommittees.length}</span>
        </h3>
        {data.activeCommittees.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {data.activeCommittees.slice(0, 6).map((c: any) => (
              <div key={c.id} className="p-3 rounded-xl border border-border bg-muted/20 hover:bg-muted/40 transition-colors">
                <p className="text-sm font-semibold text-foreground truncate">{language === "ar" ? c.nameAr : c.nameEn}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{c.members || c.memberCount || 0} {t("عضو", "members")}</p>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-muted-foreground">
            <Shield className="w-10 h-10 mx-auto mb-2 opacity-20" />
            <p className="text-sm">{t("لا توجد لجان نشطة", "No active committees")}</p>
            <Link to="/committees" className="text-xs text-primary hover:underline mt-1 inline-block">{t("إضافة لجنة", "Add Committee")}</Link>
          </div>
        )}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { icon: Users, ar: "مراجعة الطلبات المعلقة", en: "Review Pending Members", link: "/members", badge: data.pendingMembers.length, color: "text-blue-500 bg-blue-500/10" },
          { icon: BookOpen, ar: "التحكيم العلمي", en: "Scientific Review", link: "/researchers", badge: data.pendingReview.length, color: "text-purple-500 bg-purple-500/10" },
          { icon: Trophy, ar: "الجوائز المفتوحة", en: "Open Awards", link: "/awards", badge: data.openAwards.length, color: "text-amber-500 bg-amber-500/10" },
          { icon: BarChart2, ar: "عرض التقارير", en: "View Reports", link: "/reports", badge: 0, color: "text-teal-500 bg-teal-500/10" },
        ].map(action => (
          <Link key={action.link} to={action.link}
                className="rounded-2xl border border-border bg-card p-4 hover:shadow-md transition-all group text-center">
            <div className={`w-12 h-12 rounded-xl ${action.color} flex items-center justify-center mx-auto mb-2 relative`}>
              <action.icon className="w-5 h-5" />
              {action.badge > 0 && (
                <span className="absolute -top-1 -end-1 w-5 h-5 bg-red-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center">{action.badge}</span>
              )}
            </div>
            <p className="text-xs font-semibold text-foreground">{t(action.ar, action.en)}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
