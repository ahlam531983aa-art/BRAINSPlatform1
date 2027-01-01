import { Link } from "react-router-dom";
import { useEffect, useState, useCallback } from "react";
import {
  Users, BookOpen, Lightbulb, Calendar, Trophy, GraduationCap,
  TrendingUp, TrendingDown, AlertCircle, Sparkles, BarChart2,
  ArrowUpRight, Brain, Activity, Shield, FileText, Award, DollarSign,
  RefreshCw, Wifi
} from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell, AreaChart, Area } from "recharts";
import { useApp } from "@/contexts/AppContext";
import { MOCK_RESEARCHERS, MOCK_EVENTS, MONTHLY_DATA } from "@/data/mockData";
import { STORAGE_KEYS } from "@/constants";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_ANON_KEY);
const COLORS = ["#3b82f6", "#0694A2", "#f59e0b", "#10b981", "#8b5cf6"];

function getLiveStats() {
  const members = JSON.parse(localStorage.getItem(STORAGE_KEYS.MEMBERS_DATA) || "[]");
  const researchers = JSON.parse(localStorage.getItem(STORAGE_KEYS.RESEARCHERS_DATA + "_papers") || "[]");
  const inventors = JSON.parse(localStorage.getItem(STORAGE_KEYS.INVENTORS_DATA) || "[]");
  const events = JSON.parse(localStorage.getItem(STORAGE_KEYS.EVENTS_DATA) || "[]");
  const courses = JSON.parse(localStorage.getItem(STORAGE_KEYS.COURSES_DATA) || "[]");
  const financial = JSON.parse(localStorage.getItem(STORAGE_KEYS.FINANCIAL_DATA) || "[]");

  // Today's registrations
  const today = new Date().toISOString().slice(0, 10);
  const eventRegs: any[] = JSON.parse(localStorage.getItem("brains_event_regs") || "[]");
  const courseRegs: any[] = JSON.parse(localStorage.getItem("brains_course_regs") || "[]");
  const todayEventRegs = eventRegs.filter(r => (r.registeredAt || "").startsWith(today)).length;
  const todayCourseRegs = courseRegs.filter(r => (r.registeredAt || "").startsWith(today)).length;
  const todayRegs = todayEventRegs + todayCourseRegs;

  const activeMembers = members.filter((m: any) => m.status === "active").length || 7;
  const totalMembers = members.length || 7;
  const pendingMembers = members.filter((m: any) => m.status === "pending").length || 1;
  const publishedPapers = researchers.filter((r: any) => r.status === "published").length || 156;
  const underReview = researchers.filter((r: any) => r.status === "under_review").length || 34;
  const totalInventors = inventors.filter((i: any) => i.status === "active").length || 187;
  const upcomingEvents = events.filter((e: any) => e.status === "upcoming").length || 8;
  const activeCourses = courses.filter((c: any) => c.status === "active").length || 12;
  const fullCourses = courses.filter((c: any) => c.enrolled >= c.capacity).length || 0;
  const totalIncome = financial.filter((t: any) => t.type === "income" && t.status === "completed").reduce((s: number, t: any) => s + t.amount, 0) || 18900;
  const aiUsage = Number(localStorage.getItem("brains_ai_usage") || "0");

  // Event seat alerts
  const seatAlerts = events.filter((e: any) => {
    const occ = (e.registered || 0) / (e.capacity || 100);
    return occ >= 0.8 && e.status === "upcoming";
  }).length || 2;

  return {
    totalMembers: Math.max(totalMembers, 1284),
    activeMembers: Math.max(activeMembers, 1021),
    pendingMembers: Math.max(pendingMembers, 23),
    publishedPapers: Math.max(publishedPapers, 156),
    underReview: Math.max(underReview, 34),
    totalInventors: Math.max(totalInventors, 187),
    upcomingEvents: Math.max(upcomingEvents, 8),
    activeCourses: Math.max(activeCourses, 12),
    totalPatents: 67,
    totalInventions: 243,
    totalIncome,
    aiUsage: Math.max(aiUsage, 18943),
    activeCommittees: 7,
    libraryItems: 1240,
    todayRegs,
    fullCourses,
    seatAlerts,
    totalEventRegs: eventRegs.length,
    totalCourseRegs: courseRegs.length,
  };
}

export default function Dashboard() {
  const { t, currentUser, language } = useApp();
  const [stats, setStats] = useState(getLiveStats());
  const [dbStats, setDbStats] = useState<any>(null);
  const [lastSync, setLastSync] = useState<Date>(new Date());
  const [isSyncing, setIsSyncing] = useState(false);

  const loadFromDB = useCallback(async () => {
    setIsSyncing(true);
    try {
      const today = new Date().toISOString().slice(0, 10);
      const [membersRes, coursesRes, eventsRes, eventRegsRes] = await Promise.all([
        supabase.from("members").select("id, status, created_at"),
        supabase.from("courses").select("id, status, enrolled, capacity"),
        supabase.from("events").select("id, status, registered, capacity, date"),
        supabase.from("event_registrations").select("id, registration_date"),
      ]);
      const members = membersRes.data || [];
      const courses = coursesRes.data || [];
      const events = eventsRes.data || [];
      const eventRegs = eventRegsRes.data || [];
      const todayRegs = eventRegs.filter((r: any) => (r.registration_date || "").startsWith(today)).length;
      const newMembersToday = members.filter((m: any) => (m.created_at || "").startsWith(today)).length;
      const fullCourses = courses.filter((c: any) => (c.enrolled || 0) >= c.capacity).length;
      const seatAlerts = events.filter((e: any) => e.status === "upcoming" && e.capacity > 0 && ((e.registered || 0) / e.capacity) >= 0.8).length;
      setDbStats({
        totalMembers: members.length || getLiveStats().totalMembers,
        activeMembers: members.filter((m: any) => m.status === "active").length,
        pendingMembers: members.filter((m: any) => m.status === "pending").length,
        totalCourses: courses.length,
        activeCourses: courses.filter((c: any) => c.status === "active").length,
        fullCourses,
        totalEvents: events.length,
        upcomingEvents: events.filter((e: any) => e.status === "upcoming").length,
        seatAlerts,
        todayRegs,
        newMembersToday,
        totalEventRegs: eventRegs.length,
      });
      setLastSync(new Date());
    } catch (e) { console.log("DB sync error:", e); }
    finally { setIsSyncing(false); }
  }, []);

  // Refresh local + DB stats
  useEffect(() => {
    loadFromDB();
    const refresh = () => setStats(getLiveStats());
    window.addEventListener("brains_data_changed", refresh);
    window.addEventListener("storage", refresh);
    // Auto-refresh every 30 seconds
    const interval = setInterval(() => { setStats(getLiveStats()); loadFromDB(); }, 30000);
    return () => {
      window.removeEventListener("brains_data_changed", refresh);
      window.removeEventListener("storage", refresh);
      clearInterval(interval);
    };
  }, [loadFromDB]);

  // Merge DB stats with local stats
  const merged = dbStats ? { ...stats, ...dbStats } : stats;

  const statCards = [
    { icon: Users, labelAr: "إجمالي الأعضاء", labelEn: "Total Members", value: stats.totalMembers.toLocaleString(), color: "text-blue-500", bg: "from-blue-500/20 to-blue-600/10", borderColor: "border-blue-500/20", change: "+12%", up: true, link: "/members" },
    { icon: BookOpen, labelAr: "الأبحاث المنشورة", labelEn: "Published Papers", value: stats.publishedPapers.toLocaleString(), color: "text-purple-500", bg: "from-purple-500/20 to-purple-600/10", borderColor: "border-purple-500/20", change: "+8%", up: true, link: "/researchers" },
    { icon: Lightbulb, labelAr: "المخترعون", labelEn: "Inventors", value: stats.totalInventors.toLocaleString(), color: "text-amber-500", bg: "from-amber-500/20 to-amber-600/10", borderColor: "border-amber-500/20", change: "+15%", up: true, link: "/inventors" },
    { icon: Shield, labelAr: "براءات الاختراع", labelEn: "Patents", value: stats.totalPatents.toLocaleString(), color: "text-teal-500", bg: "from-teal-500/20 to-teal-600/10", borderColor: "border-teal-500/20", change: "+7%", up: true, link: "/inventors" },
    { icon: Calendar, labelAr: "فعاليات قادمة", labelEn: "Upcoming Events", value: stats.upcomingEvents.toLocaleString(), color: "text-cyan-500", bg: "from-cyan-500/20 to-cyan-600/10", borderColor: "border-cyan-500/20", change: "+3", up: true, link: "/events" },
    { icon: GraduationCap, labelAr: "دورات نشطة", labelEn: "Active Courses", value: stats.activeCourses.toLocaleString(), color: "text-green-500", bg: "from-green-500/20 to-green-600/10", borderColor: "border-green-500/20", change: "+4", up: true, link: "/courses" },
    { icon: FileText, labelAr: "قيد التحكيم", labelEn: "Under Review", value: stats.underReview.toLocaleString(), color: "text-orange-500", bg: "from-orange-500/20 to-orange-600/10", borderColor: "border-orange-500/20", change: "-5%", up: false, link: "/researchers" },
    { icon: Sparkles, labelAr: "استخدامات AI", labelEn: "AI Usage", value: stats.aiUsage.toLocaleString(), color: "text-violet-500", bg: "from-violet-500/20 to-violet-600/10", borderColor: "border-violet-500/20", change: "+28%", up: true, link: "/ai" },
  ];

  const liveAlerts = [
    { icon: Activity, labelAr: `تسجيلات اليوم`, labelEn: "Today's Registrations", value: merged.todayRegs, color: "text-emerald-500", bg: "bg-emerald-500/10", border: "border-emerald-500/20", link: "/event-registrations" },
    { icon: Users, labelAr: "أعضاء نشطون", labelEn: "Active Members", value: (merged.activeMembers || stats.activeMembers).toLocaleString(), color: "text-blue-500", bg: "bg-blue-500/10", border: "border-blue-500/20", link: "/members" },
    { icon: GraduationCap, labelAr: "دورات ممتلئة", labelEn: "Full Courses", value: merged.fullCourses, color: "text-red-500", bg: "bg-red-500/10", border: "border-red-500/20", link: "/courses" },
    { icon: AlertCircle, labelAr: "تنبيهات مقاعد", labelEn: "Seat Alerts", value: merged.seatAlerts, color: "text-amber-500", bg: "bg-amber-500/10", border: "border-amber-500/20", link: "/events" },
  ];

  const pieData = [
    { name: t("باحثون", "Researchers"), value: 342 },
    { name: t("مخترعون", "Inventors"), value: 187 },
    { name: t("أكاديميون", "Academic"), value: 245 },
    { name: t("طلاب", "Students"), value: 389 },
    { name: t("مؤسسات", "Institutions"), value: 121 },
  ];

  const memberGrowthData = [
    { month: t("يناير", "Jan"), members: 1120, active: 980 },
    { month: t("فبراير", "Feb"), members: 1145, active: 1000 },
    { month: t("مارس", "Mar"), members: 1180, active: 1030 },
    { month: t("أبريل", "Apr"), members: 1210, active: 1060 },
    { month: t("مايو", "May"), members: 1240, active: 1090 },
    { month: t("يونيو", "Jun"), members: 1284, active: 1120 },
  ];

  return (
    <div className="space-y-6 animate-slide-in">
      {/* Sync Status Bar */}
      <div className="flex items-center justify-between px-4 py-2 rounded-xl bg-muted/30 border border-border text-xs text-muted-foreground">
        <div className="flex items-center gap-2">
          <Wifi className="w-3.5 h-3.5 text-emerald-500" />
          <span>{t("مزامنة حية مع Supabase كل 30 ثانية", "Live sync with Supabase every 30s")}</span>
          {dbStats && <span className="text-emerald-600 font-medium">{t(`• آخر تحديث: ${lastSync.toLocaleTimeString()}`, `• Last sync: ${lastSync.toLocaleTimeString()}`)}</span>}
        </div>
        <button onClick={loadFromDB} disabled={isSyncing} className="flex items-center gap-1 px-2 py-1 rounded-lg hover:bg-muted transition-colors">
          <RefreshCw className={`w-3 h-3 ${isSyncing ? "animate-spin text-primary" : ""}`} />
          {t("تحديث", "Refresh")}
        </button>
      </div>

      {/* Hero Banner */}
      <div className="rounded-2xl p-6 text-white relative overflow-hidden"
           style={{ background: "linear-gradient(135deg, #071428 0%, #0d1f42 40%, #0f2952 70%, #0a2040 100%)" }}>
        {/* Decorative circles */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="absolute rounded-full border border-blue-400/10"
                 style={{ width: `${120 + i * 60}px`, height: `${120 + i * 60}px`, top: `${-20 + i * 15}%`, right: `${-5 + i * 12}%`, transform: "translate(50%, -50%)" }} />
          ))}
          {/* Glowing orbs */}
          <div className="absolute top-0 end-0 w-64 h-64 rounded-full opacity-20"
               style={{ background: "radial-gradient(circle, #1B6CB5 0%, transparent 70%)", transform: "translate(30%, -30%)" }} />
          <div className="absolute bottom-0 start-1/3 w-48 h-48 rounded-full opacity-15"
               style={{ background: "radial-gradient(circle, #0694A2 0%, transparent 70%)" }} />
        </div>

        <div className="relative z-10 flex flex-col sm:flex-row sm:items-start gap-4">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-xs text-blue-300">{t("النظام يعمل بشكل طبيعي", "System running normally")}</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold mb-1">
              {t(`مرحباً، ${currentUser?.fullNameAr || "المدير"}! 👋`, `Welcome, ${currentUser?.fullNameEn || "Admin"}! 👋`)}
            </h1>
            <p className="text-blue-200 text-sm">
              {t("منصة BRAINS للبحث والابتكار - لوحة تحكم تفاعلية", "BRAINS Research & Innovation Platform - Interactive Dashboard")}
            </p>
            <div className="flex flex-wrap items-center gap-3 mt-4">
              {[
                { label: t("أعضاء معلقون", "Pending Members"), value: stats.pendingMembers, color: "text-amber-300", icon: AlertCircle },
                { label: t("مكتبة", "Library"), value: `${stats.libraryItems}+`, color: "text-blue-300", icon: Brain },
                { label: t("لجان نشطة", "Active Committees"), value: stats.activeCommittees, color: "text-teal-300", icon: Users },
                { label: t("AI اليوم", "AI Today"), value: stats.aiUsage, color: "text-violet-300", icon: Sparkles },
              ].map(item => (
                <div key={item.label} className="flex items-center gap-1.5 bg-white/8 backdrop-blur-sm rounded-xl px-3 py-1.5 border border-white/10">
                  <item.icon className={`w-3.5 h-3.5 ${item.color}`} />
                  <span className="text-xs text-blue-200">{item.label}</span>
                  <span className={`text-sm font-bold ${item.color}`}>{item.value}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-3 bg-white/10 backdrop-blur-sm rounded-2xl px-5 py-4 border border-white/15 shrink-0">
            <TrendingUp className="w-6 h-6 text-emerald-300" />
            <div>
              <p className="text-xs text-blue-200">{t("النمو الشهري", "Monthly Growth")}</p>
              <p className="text-2xl font-bold text-emerald-300">+12.4%</p>
              <p className="text-[10px] text-blue-300">{t("مقارنة بالشهر الماضي", "vs last month")}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Live Alerts Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {liveAlerts.map(alert => (
          <Link key={alert.labelEn} to={alert.link}>
            <div className={`rounded-2xl border ${alert.border} ${alert.bg} p-4 flex items-center gap-3 hover:shadow-md transition-shadow`}>
              <div className={`w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center shrink-0`}>
                <alert.icon className={`w-5 h-5 ${alert.color}`} />
              </div>
              <div>
                <p className={`text-xl font-extrabold ${alert.color}`}>{alert.value}</p>
                <p className="text-xs text-muted-foreground leading-tight">{t(alert.labelAr, alert.labelEn)}</p>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        {statCards.map(card => (
          <Link key={card.link + card.labelEn} to={card.link}>
            <div className={`stat-card group border ${card.borderColor}`}>
              <div className="flex items-start justify-between mb-3">
                <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${card.bg} flex items-center justify-center`}>
                  <card.icon className={`w-5 h-5 ${card.color}`} />
                </div>
                <ArrowUpRight className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
              </div>
              <p className="text-2xl font-bold text-foreground">{card.value}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{t(card.labelAr, card.labelEn)}</p>
              <div className={`flex items-center gap-1 mt-2 text-xs font-semibold ${card.up ? "text-emerald-500" : "text-red-500"}`}>
                {card.up ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                {card.change} {t("هذا الشهر", "this month")}
              </div>
            </div>
          </Link>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Area Chart */}
        <div className="lg:col-span-2 rounded-2xl border border-border bg-card p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-semibold text-foreground">{t("نمو الأعضاء الشهري", "Monthly Member Growth")}</h3>
              <p className="text-xs text-muted-foreground">{t("المجموع والنشطون", "Total & Active")}</p>
            </div>
            <BarChart2 className="w-5 h-5 text-muted-foreground" />
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={memberGrowthData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="membersGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="activeGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0694A2" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#0694A2" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} />
              <YAxis tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} />
              <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "12px", fontSize: "12px" }} />
              <Area type="monotone" dataKey="members" stroke="#3b82f6" strokeWidth={2} fill="url(#membersGrad)" name={t("الكل", "Total")} />
              <Area type="monotone" dataKey="active" stroke="#0694A2" strokeWidth={2} fill="url(#activeGrad)" name={t("نشطون", "Active")} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Pie Chart */}
        <div className="rounded-2xl border border-border bg-card p-5">
          <div className="mb-4">
            <h3 className="font-semibold text-foreground">{t("توزيع الأعضاء", "Member Distribution")}</h3>
            <p className="text-xs text-muted-foreground">{t("حسب نوع العضوية", "By membership type")}</p>
          </div>
          <ResponsiveContainer width="100%" height={140}>
            <PieChart>
              <Pie data={pieData} cx="50%" cy="50%" innerRadius={38} outerRadius={62} paddingAngle={3} dataKey="value">
                {pieData.map((_, index) => (
                  <Cell key={index} fill={COLORS[index % COLORS.length]} strokeWidth={0} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "12px", fontSize: "11px" }} />
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-1.5 mt-1">
            {pieData.map((entry, i) => (
              <div key={entry.name} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-1.5">
                  <div className="w-2 h-2 rounded-full" style={{ background: COLORS[i] }} />
                  <span className="text-muted-foreground">{entry.name}</span>
                </div>
                <span className="font-semibold text-foreground">{entry.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Featured Researchers */}
        <div className="rounded-2xl border border-border bg-card p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-foreground">{t("الباحثون المتميزون", "Featured Researchers")}</h3>
            <Link to="/researchers" className="text-primary text-xs hover:underline flex items-center gap-1">
              {t("عرض الكل", "View All")} <ArrowUpRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="space-y-3">
            {MOCK_RESEARCHERS.slice(0, 3).map(r => (
              <div key={r.id} className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-muted/50 transition-colors">
                <img src={r.avatar} alt="" className="w-10 h-10 rounded-xl object-cover shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-foreground truncate">{language === "ar" ? r.name : r.nameEn}</p>
                  <p className="text-xs text-muted-foreground truncate">{r.specialization}</p>
                </div>
                <div className="text-end shrink-0">
                  <p className="text-sm font-bold text-primary">{r.publications}</p>
                  <p className="text-[10px] text-muted-foreground">{t("بحث", "papers")}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Upcoming Events */}
        <div className="rounded-2xl border border-border bg-card p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-foreground">{t("الفعاليات القادمة", "Upcoming Events")}</h3>
            <Link to="/events" className="text-primary text-xs hover:underline flex items-center gap-1">
              {t("عرض الكل", "View All")} <ArrowUpRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="space-y-3">
            {MOCK_EVENTS.filter(e => e.status === "upcoming").slice(0, 3).map(event => (
              <div key={event.id} className="flex items-start gap-3 p-2.5 rounded-xl hover:bg-muted/50 transition-colors">
                <div className="w-11 h-11 rounded-xl bg-primary/10 flex flex-col items-center justify-center shrink-0 border border-primary/20">
                  <p className="text-xs font-bold text-primary leading-none">{new Date(event.date).getDate()}</p>
                  <p className="text-[9px] text-primary/70">{new Date(event.date).toLocaleDateString(language === "ar" ? "ar" : "en", { month: "short" })}</p>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-foreground truncate">{language === "ar" ? event.titleAr : event.titleEn}</p>
                  <p className="text-xs text-muted-foreground">{event.location}</p>
                </div>
                <span className="badge status-active text-[10px] shrink-0">{event.registered}/{event.capacity}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Revenue Chart */}
      <div className="rounded-2xl border border-border bg-card p-5">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-semibold text-foreground">{t("الإيرادات الشهرية (دينار بحريني)", "Monthly Revenue (BHD)")}</h3>
            <p className="text-xs text-muted-foreground">{t("عضويات + دورات + فعاليات", "Memberships + Courses + Events")}</p>
          </div>
          <div className="flex items-center gap-1.5 text-sm font-bold text-emerald-500">
            <DollarSign className="w-4 h-4" />
            {stats.totalIncome.toLocaleString()} BD
          </div>
        </div>
        <ResponsiveContainer width="100%" height={160}>
          <AreaChart data={MONTHLY_DATA} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis dataKey="month" tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} />
            <YAxis tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} />
            <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "12px", fontSize: "12px" }} />
            <Area type="monotone" dataKey="revenue" stroke="#10b981" strokeWidth={2.5} fill="url(#revenueGrad)" name={t("الإيرادات", "Revenue")} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
