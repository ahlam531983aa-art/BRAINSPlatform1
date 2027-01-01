import { useState, useEffect } from "react";
import {
  DollarSign, Plus, TrendingUp, TrendingDown, CreditCard, FileText,
  Download, Edit, Trash2, X, Check, PieChart as PieIcon, BarChart2,
  Target, Gift, Filter, Search, RefreshCw, Wallet, ArrowUpRight, ArrowDownRight,
  Printer, Building2
} from "lucide-react";
import brainsLogo from "@/assets/brains-logo.jpeg";
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, Legend
} from "recharts";
import { useApp } from "@/contexts/AppContext";
import { STORAGE_KEYS } from "@/constants";

interface Transaction {
  id: string;
  type: "income" | "expense";
  category: string;
  description: string;
  amount: number;
  date: string;
  status: "completed" | "pending" | "cancelled";
  reference: string;
  notes?: string;
  fund?: string;
}

interface GrantFund {
  id: string;
  nameAr: string;
  nameEn: string;
  totalBudget: number;
  spent: number;
  remaining: number;
  startDate: string;
  endDate: string;
  status: "active" | "completed" | "pending";
  beneficiary?: string;
}

const COLORS = ["#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6", "#0694A2", "#ec4899"];

const CATEGORIES_INCOME = ["عضويات", "دورات", "فعاليات", "رعايات", "منح حكومية", "تبرعات", "خدمات استشارية", "نشر علمي", "أخرى"];
const CATEGORIES_EXPENSE = ["فعاليات", "تشغيل", "رواتب موظفين", "تسويق وإعلان", "معدات تقنية", "مشتريات مكتبية", "منح بحثية", "تدريب", "صيانة", "أخرى"];

const DEFAULT_GRANTS: GrantFund[] = [
  { id: "g1", nameAr: "منحة الابتكار التقني 2025", nameEn: "Tech Innovation Grant 2025", totalBudget: 25000, spent: 14500, remaining: 10500, startDate: "2025-01-01", endDate: "2025-12-31", status: "active", beneficiary: "فريق الذكاء الاصطناعي" },
  { id: "g2", nameAr: "صندوق البحث الطبي", nameEn: "Medical Research Fund", totalBudget: 40000, spent: 40000, remaining: 0, startDate: "2024-06-01", endDate: "2025-06-30", status: "completed", beneficiary: "د. فاطمة النعيمي" },
  { id: "g3", nameAr: "منحة الطاقة المتجددة", nameEn: "Renewable Energy Grant", totalBudget: 18000, spent: 3200, remaining: 14800, startDate: "2025-04-01", endDate: "2026-03-31", status: "active", beneficiary: "فريق البيئة والطاقة" },
];

const INITIAL_TRANSACTIONS: Transaction[] = [
  { id: "f1", type: "income", category: "عضويات", description: "رسوم عضوية - دفعة Q1 2025", amount: 8400, date: "2025-03-15", status: "completed", reference: "INV-2025-001" },
  { id: "f2", type: "income", category: "دورات", description: "تسجيل دورة تعلم الآلة وتحليل البيانات", amount: 3500, date: "2025-03-20", status: "completed", reference: "INV-2025-002" },
  { id: "f3", type: "expense", category: "فعاليات", description: "تكاليف ورشة البحث العلمي التطبيقي", amount: 1800, date: "2025-03-22", status: "completed", reference: "EXP-2025-001" },
  { id: "f4", type: "income", category: "رعايات", description: "رعاية مؤتمر الابتكار البحريني 2025", amount: 12000, date: "2025-04-01", status: "completed", reference: "INV-2025-003" },
  { id: "f5", type: "expense", category: "تشغيل", description: "إيجار مقر الجمعية - أبريل + مايو", amount: 1200, date: "2025-04-05", status: "completed", reference: "EXP-2025-002" },
  { id: "f6", type: "income", category: "منح حكومية", description: "منحة وزارة الصناعة والتجارة", amount: 20000, date: "2025-04-10", status: "pending", reference: "INV-2025-004" },
  { id: "f7", type: "expense", category: "رواتب موظفين", description: "رواتب الموظفين - مارس 2025", amount: 4500, date: "2025-03-31", status: "completed", reference: "EXP-2025-003" },
  { id: "f8", type: "income", category: "خدمات استشارية", description: "خدمات استشارية للبحث العلمي - جامعة البحرين", amount: 5000, date: "2025-05-01", status: "completed", reference: "INV-2025-005" },
  { id: "f9", type: "expense", category: "منح بحثية", description: "دعم منحة الابتكار التقني Q1", amount: 6250, date: "2025-03-01", status: "completed", reference: "EXP-2025-004" },
  { id: "f10", type: "expense", category: "تسويق وإعلان", description: "حملة توعوية بفعاليات الجمعية", amount: 800, date: "2025-04-20", status: "completed", reference: "EXP-2025-005" },
];

function getTransactions(): Transaction[] {
  const stored = localStorage.getItem(STORAGE_KEYS.FINANCIAL_DATA);
  if (stored) return JSON.parse(stored);
  localStorage.setItem(STORAGE_KEYS.FINANCIAL_DATA, JSON.stringify(INITIAL_TRANSACTIONS));
  return INITIAL_TRANSACTIONS;
}
function saveTransactions(data: Transaction[]) {
  localStorage.setItem(STORAGE_KEYS.FINANCIAL_DATA, JSON.stringify(data));
  window.dispatchEvent(new Event("brains_data_changed"));
}
function getGrants(): GrantFund[] {
  const stored = localStorage.getItem("brains_grants");
  if (stored) return JSON.parse(stored);
  localStorage.setItem("brains_grants", JSON.stringify(DEFAULT_GRANTS));
  return DEFAULT_GRANTS;
}
function saveGrants(data: GrantFund[]) {
  localStorage.setItem("brains_grants", JSON.stringify(data));
}

type ActiveView = "overview" | "transactions" | "grants" | "reports";

export default function FinancialPage() {
  const { t, language } = useApp();
  const [transactions, setTransactions] = useState<Transaction[]>(getTransactions);
  const [grants, setGrants] = useState<GrantFund[]>(getGrants);
  const [activeView, setActiveView] = useState<ActiveView>("overview");
  const [showForm, setShowForm] = useState(false);
  const [showGrantForm, setShowGrantForm] = useState(false);
  const [editItem, setEditItem] = useState<Transaction | null>(null);
  const [filterType, setFilterType] = useState<"all" | "income" | "expense">("all");
  const [filterStatus, setFilterStatus] = useState("all");
  const [search, setSearch] = useState("");
  const [form, setForm] = useState({ type: "income", category: "", description: "", amount: "", date: new Date().toISOString().split("T")[0], status: "completed", notes: "", fund: "" });
  const [grantForm, setGrantForm] = useState({ nameAr: "", nameEn: "", totalBudget: "", spent: "0", startDate: "", endDate: "", status: "active", beneficiary: "" });

  const totalIncome = transactions.filter(t => t.type === "income" && t.status === "completed").reduce((s, t) => s + t.amount, 0);
  const totalExpense = transactions.filter(t => t.type === "expense" && t.status === "completed").reduce((s, t) => s + t.amount, 0);
  const balance = totalIncome - totalExpense;
  const pending = transactions.filter(t => t.status === "pending").reduce((s, t) => s + t.amount, 0);
  const totalGrantBudget = grants.reduce((s, g) => s + g.totalBudget, 0);
  const totalGrantSpent = grants.reduce((s, g) => s + g.spent, 0);

  const filtered = transactions.filter(t => {
    const matchType = filterType === "all" || t.type === filterType;
    const matchStatus = filterStatus === "all" || t.status === filterStatus;
    const matchSearch = !search || t.description.toLowerCase().includes(search.toLowerCase()) || t.category.toLowerCase().includes(search.toLowerCase()) || t.reference.toLowerCase().includes(search.toLowerCase());
    return matchType && matchStatus && matchSearch;
  });

  // Monthly data for charts
  const monthlyData = [
    { month: t("يناير", "Jan"), income: 8200, expense: 3400, balance: 4800 },
    { month: t("فبراير", "Feb"), income: 7400, expense: 4100, balance: 3300 },
    { month: t("مارس", "Mar"), income: 12300, expense: 6200, balance: 6100 },
    { month: t("أبريل", "Apr"), income: 21200, expense: 8500, balance: 12700 },
    { month: t("مايو", "May"), income: 15600, expense: 5800, balance: 9800 },
    { month: t("يونيو", "Jun"), income: 13200, expense: 4200, balance: 9000 },
  ];

  // Category breakdown
  const categoryBreakdown = [
    { name: t("عضويات", "Memberships"), value: transactions.filter(t => t.category === "عضويات" && t.status === "completed").reduce((s, t) => s + t.amount, 0) || 8400 },
    { name: t("دورات", "Courses"), value: transactions.filter(t => t.category === "دورات" && t.status === "completed").reduce((s, t) => s + t.amount, 0) || 3500 },
    { name: t("رعايات", "Sponsorships"), value: transactions.filter(t => t.category === "رعايات" && t.status === "completed").reduce((s, t) => s + t.amount, 0) || 12000 },
    { name: t("منح", "Grants"), value: transactions.filter(t => t.category === "منح حكومية" && t.status === "completed").reduce((s, t) => s + t.amount, 0) || 0 },
    { name: t("خدمات", "Services"), value: transactions.filter(t => t.category === "خدمات استشارية" && t.status === "completed").reduce((s, t) => s + t.amount, 0) || 5000 },
  ].filter(c => c.value > 0);

  // Expense breakdown
  const expenseBreakdown = [
    { name: t("فعاليات", "Events"), value: 1800 },
    { name: t("تشغيل", "Operations"), value: 1200 },
    { name: t("رواتب", "Salaries"), value: 4500 },
    { name: t("منح بحثية", "Research Grants"), value: 6250 },
    { name: t("تسويق", "Marketing"), value: 800 },
  ];

  const openAdd = () => {
    setEditItem(null);
    setForm({ type: "income", category: "", description: "", amount: "", date: new Date().toISOString().split("T")[0], status: "completed", notes: "", fund: "" });
    setShowForm(true);
  };
  const openEdit = (item: Transaction) => {
    setEditItem(item);
    setForm({ type: item.type, category: item.category, description: item.description, amount: String(item.amount), date: item.date, status: item.status, notes: item.notes || "", fund: item.fund || "" });
    setShowForm(true);
  };
  const handleSave = () => {
    if (!form.description.trim() || !form.amount || !form.category) return;
    const ref = `${form.type === "income" ? "INV" : "EXP"}-${Date.now()}`;
    if (editItem) {
      const updated = transactions.map(t => t.id === editItem.id ? { ...t, ...form, amount: Number(form.amount) } : t);
      setTransactions(updated); saveTransactions(updated);
    } else {
      const newT: Transaction = { id: `f_${Date.now()}`, ...form as any, amount: Number(form.amount), reference: ref };
      const updated = [newT, ...transactions];
      setTransactions(updated); saveTransactions(updated);
    }
    setShowForm(false);
  };
  const handleDelete = (id: string) => {
    if (!confirm(t("هل تريد حذف هذه المعاملة؟", "Delete this transaction?"))) return;
    const updated = transactions.filter(t => t.id !== id);
    setTransactions(updated); saveTransactions(updated);
  };
  const handleGrantSave = () => {
    if (!grantForm.nameAr.trim() || !grantForm.totalBudget) return;
    const budget = Number(grantForm.totalBudget);
    const spent = Number(grantForm.spent);
    const newG: GrantFund = {
      id: `g_${Date.now()}`,
      nameAr: grantForm.nameAr,
      nameEn: grantForm.nameEn || grantForm.nameAr,
      totalBudget: budget,
      spent,
      remaining: budget - spent,
      startDate: grantForm.startDate,
      endDate: grantForm.endDate,
      status: grantForm.status as any,
      beneficiary: grantForm.beneficiary,
    };
    const updated = [newG, ...grants];
    setGrants(updated); saveGrants(updated);
    setShowGrantForm(false);
    setGrantForm({ nameAr: "", nameEn: "", totalBudget: "", spent: "0", startDate: "", endDate: "", status: "active", beneficiary: "" });
  };
  const deleteGrant = (id: string) => {
    if (!confirm(t("حذف هذا الصندوق؟", "Delete this fund?"))) return;
    const updated = grants.filter(g => g.id !== id);
    setGrants(updated); saveGrants(updated);
  };

  const exportPDF = () => {
    const printWindow = window.open("", "_blank");
    if (!printWindow) return;

    const totalIncomePDF = totalIncome;
    const totalExpensePDF = totalExpense;
    const balancePDF = balance;
    const now = new Date();

    // Quarterly breakdown
    const quarters = [
      { label: "Q1 2025", income: 11300, expense: 5800 },
      { label: "Q2 2025", income: 34200, expense: 14500 },
      { label: "Q3 2025", income: 0, expense: 0 },
      { label: "Q4 2025", income: 0, expense: 0 },
    ];

    const html = `
<!DOCTYPE html>
<html dir="rtl" lang="ar">
<head>
  <meta charset="UTF-8" />
  <title>التقرير المالي - BRAINS ${now.getFullYear()}</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: 'Segoe UI', Arial, sans-serif; direction: rtl; background: #fff; color: #1a1a2e; padding: 40px; }
    .header { display: flex; align-items: center; gap: 20px; border-bottom: 3px solid #1B6CB5; padding-bottom: 20px; margin-bottom: 30px; }
    .logo { width: 70px; height: 70px; border-radius: 12px; object-fit: contain; }
    .header-text h1 { font-size: 22px; font-weight: 700; color: #1B6CB5; }
    .header-text p { color: #666; font-size: 13px; margin-top: 4px; }
    .report-meta { display: flex; gap: 20px; font-size: 12px; color: #888; margin-top: 4px; }
    .section-title { font-size: 16px; font-weight: 700; color: #1B6CB5; border-right: 4px solid #0694A2; padding-right: 12px; margin: 25px 0 15px; }
    .kpi-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 15px; margin-bottom: 25px; }
    .kpi-card { border: 1px solid #e0e7ef; border-radius: 12px; padding: 18px; text-align: center; }
    .kpi-value { font-size: 24px; font-weight: 700; }
    .kpi-label { font-size: 12px; color: #666; margin-top: 4px; }
    .income { color: #10b981; } .expense { color: #ef4444; } .balance { color: #1B6CB5; }
    table { width: 100%; border-collapse: collapse; font-size: 12px; }
    th { background: #1B6CB5; color: white; padding: 10px 12px; text-align: right; font-weight: 600; }
    td { padding: 9px 12px; border-bottom: 1px solid #f0f0f0; }
    tr:nth-child(even) td { background: #f8fafc; }
    .q-table { border: 1px solid #e0e7ef; border-radius: 8px; overflow: hidden; }
    .signature-box { border: 1px solid #ccc; border-radius: 8px; padding: 20px; margin-top: 15px; min-height: 80px; }
    .signature-label { font-size: 12px; color: #888; margin-bottom: 8px; }
    .footer { text-align: center; font-size: 11px; color: #aaa; margin-top: 40px; border-top: 1px solid #eee; padding-top: 15px; }
    .badge-income { background: #d1fae5; color: #065f46; border-radius: 6px; padding: 2px 8px; font-size: 11px; }
    .badge-expense { background: #fee2e2; color: #991b1b; border-radius: 6px; padding: 2px 8px; font-size: 11px; }
    @media print { body { padding: 20px; } }
  </style>
</head>
<body>
  <div class="header">
    <img src="${window.location.origin}/brains-logo.jpeg" class="logo" onerror="this.style.display='none'" />
    <div class="header-text">
      <h1>التقرير المالي الشامل</h1>
      <p>الجمعية البحرينية للباحثين والمخترعين - BRAINS</p>
      <div class="report-meta">
        <span>📅 تاريخ التقرير: ${now.toLocaleDateString("ar-BH", { year: "numeric", month: "long", day: "numeric" })}</span>
        <span>🕐 ${now.toLocaleTimeString("ar-BH")}</span>
        <span>📋 السنة المالية: ${now.getFullYear()}</span>
      </div>
    </div>
  </div>

  <div class="kpi-grid">
    <div class="kpi-card"><div class="kpi-value income">+${totalIncomePDF.toLocaleString()} BD</div><div class="kpi-label">إجمالي الإيرادات</div></div>
    <div class="kpi-card"><div class="kpi-value expense">-${totalExpensePDF.toLocaleString()} BD</div><div class="kpi-label">إجمالي المصروفات</div></div>
    <div class="kpi-card"><div class="kpi-value balance">${balancePDF.toLocaleString()} BD</div><div class="kpi-label">صافي الرصيد ${balancePDF >= 0 ? "(فائض)" : "(عجز)"}</div></div>
  </div>

  <div class="section-title">الملخص الربع سنوي</div>
  <table class="q-table">
    <thead><tr><th>الربع</th><th>الإيرادات (BD)</th><th>المصروفات (BD)</th><th>الصافي (BD)</th></tr></thead>
    <tbody>
      ${quarters.map(q => `<tr><td><strong>${q.label}</strong></td><td class="income">+${q.income.toLocaleString()}</td><td class="expense">-${q.expense.toLocaleString()}</td><td class="${q.income - q.expense >= 0 ? "income" : "expense"}"><strong>${(q.income - q.expense).toLocaleString()}</strong></td></tr>`).join("")}
      <tr style="background:#f0f4ff"><td><strong>المجموع السنوي</strong></td><td class="income"><strong>+${(11300 + 34200).toLocaleString()}</strong></td><td class="expense"><strong>-${(5800 + 14500).toLocaleString()}</strong></td><td class="income"><strong>${(45500 - 20300).toLocaleString()} BD</strong></td></tr>
    </tbody>
  </table>

  <div class="section-title">سجل المعاملات المالية (${transactions.length} معاملة)</div>
  <table>
    <thead><tr><th>المرجع</th><th>الوصف</th><th>التصنيف</th><th>النوع</th><th>المبلغ (BD)</th><th>التاريخ</th><th>الحالة</th></tr></thead>
    <tbody>
      ${transactions.slice(0, 30).map(tx => `<tr><td><code>${tx.reference}</code></td><td>${tx.description}</td><td>${tx.category}</td><td><span class="badge-${tx.type}">${tx.type === "income" ? "إيراد" : "مصروف"}</span></td><td class="${tx.type === "income" ? "income" : "expense"}"><strong>${tx.type === "income" ? "+" : "-"}${tx.amount.toLocaleString()}</strong></td><td>${new Date(tx.date).toLocaleDateString("ar-BH")}</td><td>${tx.status === "completed" ? "✅" : tx.status === "pending" ? "⏳" : "❌"}</td></tr>`).join("")}
    </tbody>
  </table>

  <div class="section-title">توقيع الرئيسة التنفيذية</div>
  <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px;">
    <div class="signature-box">
      <div class="signature-label">توقيع رئيسة الجمعية</div>
      <div style="font-size: 11px; color: #aaa; margin-top: 40px;">الاسم: ____________________________</div>
    </div>
    <div class="signature-box">
      <div class="signature-label">ختم الجمعية الرسمي</div>
    </div>
  </div>

  <div class="footer">
    تم إنشاء هذا التقرير تلقائياً من منصة BRAINS المالية — ${now.toLocaleDateString("ar-BH", { year: "numeric", month: "long", day: "numeric" })}
    <br/>جميع الأرقام بالدينار البحريني (BD) • الجمعية البحرينية للباحثين والمخترعين
  </div>
</body>
</html>`;

    printWindow.document.write(html);
    printWindow.document.close();
    setTimeout(() => printWindow.print(), 500);
  };

  const exportCSV = () => {
    const rows = [["المرجع", "الوصف", "التصنيف", "النوع", "المبلغ", "التاريخ", "الحالة"]];
    filtered.forEach(t => rows.push([t.reference, t.description, t.category, t.type === "income" ? "إيراد" : "مصروف", String(t.amount), t.date, t.status]));
    const csv = rows.map(r => r.join(",")).join("\n");
    const blob = new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8;" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = `BRAINS-Financial-${Date.now()}.csv`; a.click();
  };

  const views = [
    { id: "overview", ar: "نظرة عامة", en: "Overview", icon: BarChart2 },
    { id: "transactions", ar: "المعاملات", en: "Transactions", icon: FileText },
    { id: "grants", ar: "صناديق المنح", en: "Grant Funds", icon: Gift },
    { id: "reports", ar: "التقارير", en: "Reports", icon: PieIcon },
  ];

  return (
    <div className="space-y-6 animate-slide-in">
      <div className="page-header flex flex-col sm:flex-row sm:items-center gap-4">
        <div>
          <h1 className="section-title flex items-center gap-2"><DollarSign className="w-6 h-6 text-primary" />{t("النظام المالي المتكامل", "Integrated Financial System")}</h1>
          <p className="section-subtitle">{t("ميزانية تفاعلية، تتبع إيرادات ومصروفات، صناديق المنح، وتقارير مالية متقدمة", "Interactive budget, revenue & expense tracking, grant funds, advanced financial reports")}</p>
        </div>
        <div className="flex gap-2 sm:ms-auto flex-wrap">
          <button onClick={exportPDF} className="btn-primary text-sm py-2 gap-1"><Printer className="w-4 h-4" />{t("تصدير PDF", "Export PDF")}</button>
          <button onClick={exportCSV} className="btn-outline text-sm py-2 gap-1"><Download className="w-4 h-4" />{t("تصدير CSV", "Export CSV")}</button>
          <button onClick={() => { setActiveView("grants"); setShowGrantForm(true); }} className="btn-outline text-sm py-2 gap-1"><Gift className="w-4 h-4" />{t("صندوق منح", "Grant Fund")}</button>
          <button onClick={openAdd} className="btn-primary text-sm py-2 gap-1"><Plus className="w-4 h-4" />{t("معاملة جديدة", "New Transaction")}</button>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { icon: TrendingUp, label: t("إجمالي الإيرادات", "Total Income"), value: `${totalIncome.toLocaleString()} BD`, sub: t("معاملات مكتملة", "Completed"), color: "text-emerald-600", bg: "bg-emerald-500/10", border: "border-emerald-500/20", arrow: ArrowUpRight, up: true },
          { icon: TrendingDown, label: t("إجمالي المصروفات", "Total Expenses"), value: `${totalExpense.toLocaleString()} BD`, sub: t("معاملات مكتملة", "Completed"), color: "text-red-600", bg: "bg-red-500/10", border: "border-red-500/20", arrow: ArrowDownRight, up: false },
          { icon: Wallet, label: t("صافي الرصيد", "Net Balance"), value: `${balance.toLocaleString()} BD`, sub: balance >= 0 ? t("فائض", "Surplus") : t("عجز", "Deficit"), color: balance >= 0 ? "text-blue-600" : "text-red-600", bg: "bg-blue-500/10", border: "border-blue-500/20", arrow: balance >= 0 ? ArrowUpRight : ArrowDownRight, up: balance >= 0 },
          { icon: CreditCard, label: t("معلقة / منح", "Pending / Grants"), value: `${pending.toLocaleString()} BD`, sub: `${grants.filter(g => g.status === "active").length} ${t("صندوق نشط", "active funds")}`, color: "text-amber-600", bg: "bg-amber-500/10", border: "border-amber-500/20", arrow: null, up: true },
        ].map(s => (
          <div key={s.label} className={`stat-card border ${s.border} relative overflow-hidden`}>
            <div className={`w-10 h-10 rounded-xl ${s.bg} flex items-center justify-center mb-3`}>
              <s.icon className={`w-5 h-5 ${s.color}`} />
            </div>
            <p className={`text-xl font-bold ${s.color}`}>{s.value}</p>
            <p className="text-xs font-semibold text-foreground mt-0.5">{s.label}</p>
            <p className="text-[10px] text-muted-foreground">{s.sub}</p>
            {s.arrow && <s.arrow className={`absolute top-3 end-3 w-4 h-4 ${s.up ? "text-emerald-500" : "text-red-500"}`} />}
          </div>
        ))}
      </div>

      {/* View Tabs */}
      <div className="flex gap-1 bg-muted/40 rounded-2xl p-1 overflow-x-auto">
        {views.map(v => (
          <button key={v.id} onClick={() => setActiveView(v.id as ActiveView)}
                  className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-sm font-medium transition-all whitespace-nowrap ${activeView === v.id ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}>
            <v.icon className="w-4 h-4" />{t(v.ar, v.en)}
          </button>
        ))}
      </div>

      {/* ── OVERVIEW ── */}
      {activeView === "overview" && (
        <div className="space-y-5">
          {/* Area Chart */}
          <div className="rounded-2xl border border-border bg-card p-5">
            <h3 className="font-semibold text-foreground mb-4">{t("التدفق المالي الشهري (دينار بحريني)", "Monthly Cash Flow (BHD)")}</h3>
            <ResponsiveContainer width="100%" height={240}>
              <AreaChart data={monthlyData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="incGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="expGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="balGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} />
                <YAxis tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} />
                <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "12px", fontSize: "12px" }} />
                <Legend />
                <Area type="monotone" dataKey="income" stroke="#10b981" strokeWidth={2} fill="url(#incGrad)" name={t("إيرادات", "Income")} />
                <Area type="monotone" dataKey="expense" stroke="#ef4444" strokeWidth={2} fill="url(#expGrad)" name={t("مصروفات", "Expenses")} />
                <Area type="monotone" dataKey="balance" stroke="#3b82f6" strokeWidth={2} fill="url(#balGrad)" name={t("الرصيد", "Balance")} />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* Income Pie */}
            <div className="rounded-2xl border border-border bg-card p-5">
              <h3 className="font-semibold text-foreground mb-4">{t("توزيع مصادر الإيراد", "Revenue Sources Breakdown")}</h3>
              <div className="flex items-center gap-4">
                <ResponsiveContainer width={160} height={160}>
                  <PieChart>
                    <Pie data={categoryBreakdown} cx="50%" cy="50%" innerRadius={40} outerRadius={70} paddingAngle={3} dataKey="value">
                      {categoryBreakdown.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                    </Pie>
                    <Tooltip contentStyle={{ fontSize: "11px", borderRadius: "10px" }} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="flex-1 space-y-2">
                  {categoryBreakdown.map((d, i) => (
                    <div key={d.name} className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <div className="w-2.5 h-2.5 rounded-full" style={{ background: COLORS[i] }} />
                        <span className="text-muted-foreground">{d.name}</span>
                      </div>
                      <span className="font-bold text-foreground">{d.value.toLocaleString()} BD</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Expense Bar */}
            <div className="rounded-2xl border border-border bg-card p-5">
              <h3 className="font-semibold text-foreground mb-4">{t("توزيع المصروفات", "Expense Breakdown")}</h3>
              <ResponsiveContainer width="100%" height={180}>
                <BarChart data={expenseBreakdown} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="name" tick={{ fontSize: 9, fill: "hsl(var(--muted-foreground))" }} />
                  <YAxis tick={{ fontSize: 9, fill: "hsl(var(--muted-foreground))" }} />
                  <Tooltip contentStyle={{ fontSize: "11px", borderRadius: "10px" }} />
                  <Bar dataKey="value" radius={[6, 6, 0, 0]} name={t("المبلغ", "Amount")}>
                    {expenseBreakdown.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Budget KPIs */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { ar: "نسبة الإنفاق", en: "Expense Ratio", value: totalIncome > 0 ? `${Math.round((totalExpense / totalIncome) * 100)}%` : "0%", note: t("من الإيرادات", "of revenue") },
              { ar: "نسبة الادخار", en: "Savings Rate", value: totalIncome > 0 ? `${Math.round(((totalIncome - totalExpense) / totalIncome) * 100)}%` : "0%", note: t("من الإيرادات", "of revenue") },
              { ar: "إجمالي الصناديق", en: "Total Funds", value: `${totalGrantBudget.toLocaleString()} BD`, note: t("ميزانية المنح", "grants budget") },
              { ar: "المنصرف من المنح", en: "Grant Utilization", value: totalGrantBudget > 0 ? `${Math.round((totalGrantSpent / totalGrantBudget) * 100)}%` : "0%", note: t("من إجمالي المنح", "of total grants") },
            ].map(kpi => (
              <div key={kpi.ar} className="rounded-2xl border border-border bg-muted/20 p-4 text-center">
                <p className="text-2xl font-extrabold text-primary">{kpi.value}</p>
                <p className="text-xs font-semibold text-foreground mt-0.5">{t(kpi.ar, kpi.en)}</p>
                <p className="text-[10px] text-muted-foreground">{kpi.note}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── TRANSACTIONS ── */}
      {activeView === "transactions" && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute start-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input type="text" placeholder={t("بحث في المعاملات...", "Search transactions...")} value={search} onChange={e => setSearch(e.target.value)} className="form-input ps-9 py-2.5 text-sm" />
            </div>
            <select value={filterType} onChange={e => setFilterType(e.target.value as any)} className="form-input py-2.5 text-sm w-full sm:w-36">
              <option value="all">{t("الكل", "All")}</option>
              <option value="income">{t("إيرادات", "Income")}</option>
              <option value="expense">{t("مصروفات", "Expenses")}</option>
            </select>
            <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} className="form-input py-2.5 text-sm w-full sm:w-36">
              <option value="all">{t("جميع الحالات", "All Status")}</option>
              <option value="completed">{t("مكتملة", "Completed")}</option>
              <option value="pending">{t("معلقة", "Pending")}</option>
              <option value="cancelled">{t("ملغاة", "Cancelled")}</option>
            </select>
          </div>

          <div className="rounded-2xl border border-border bg-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>{t("الوصف والمرجع", "Description & Ref")}</th>
                    <th>{t("التصنيف", "Category")}</th>
                    <th>{t("النوع", "Type")}</th>
                    <th>{t("المبلغ (BD)", "Amount (BD)")}</th>
                    <th>{t("التاريخ", "Date")}</th>
                    <th>{t("الحالة", "Status")}</th>
                    <th>{t("إجراءات", "Actions")}</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map(item => (
                    <tr key={item.id}>
                      <td>
                        <p className="text-sm font-semibold text-foreground">{item.description}</p>
                        <p className="text-xs text-muted-foreground font-mono">{item.reference}</p>
                        {item.notes && <p className="text-xs text-muted-foreground/70 truncate max-w-48">{item.notes}</p>}
                      </td>
                      <td><span className="badge bg-muted text-muted-foreground text-xs">{item.category}</span></td>
                      <td>
                        <span className={`badge text-xs ${item.type === "income" ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400" : "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"}`}>
                          {item.type === "income" ? <><TrendingUp className="w-3 h-3" />{t("إيراد", "Income")}</> : <><TrendingDown className="w-3 h-3" />{t("مصروف", "Expense")}</>}
                        </span>
                      </td>
                      <td><span className={`text-sm font-bold ${item.type === "income" ? "text-emerald-600" : "text-red-600"}`}>{item.type === "income" ? "+" : "-"}{item.amount.toLocaleString()}</span></td>
                      <td><span className="text-sm text-foreground">{new Date(item.date).toLocaleDateString(language === "ar" ? "ar-BH" : "en-BH")}</span></td>
                      <td><span className={`badge text-xs ${item.status === "completed" ? "status-active" : item.status === "pending" ? "status-pending" : "status-inactive"}`}>{item.status === "completed" ? t("مكتمل", "Done") : item.status === "pending" ? t("معلق", "Pending") : t("ملغي", "Cancelled")}</span></td>
                      <td>
                        <div className="flex items-center gap-1">
                          <button onClick={() => openEdit(item)} className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-primary"><Edit className="w-3.5 h-3.5" /></button>
                          <button onClick={() => handleDelete(item.id)} className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-muted-foreground hover:text-destructive"><Trash2 className="w-3.5 h-3.5" /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {filtered.length === 0 && <div className="text-center py-12 text-muted-foreground"><FileText className="w-10 h-10 mx-auto mb-2 opacity-30" /><p className="text-sm">{t("لا توجد معاملات", "No transactions")}</p></div>}
          </div>
          <p className="text-xs text-muted-foreground text-end">{filtered.length} {t("معاملة", "transactions")} | {t("مجموع المرشح", "Filtered total")}: <strong>{filtered.filter(t => t.type === "income").reduce((s, t) => s + t.amount, 0).toLocaleString()} BD</strong></p>
        </div>
      )}

      {/* ── GRANTS ── */}
      {activeView === "grants" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">{t("صناديق المنح البحثية وتتبع الإنفاق", "Research grant funds and spending tracking")}</p>
            <button onClick={() => setShowGrantForm(true)} className="btn-primary text-sm py-2 gap-1"><Plus className="w-4 h-4" />{t("صندوق جديد", "New Fund")}</button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {grants.map(g => {
              const pct = Math.round((g.spent / g.totalBudget) * 100);
              return (
                <div key={g.id} className="rounded-2xl border border-border bg-card p-5 card-hover">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1 min-w-0">
                      <h3 className="font-bold text-foreground text-sm leading-snug">{language === "ar" ? g.nameAr : g.nameEn}</h3>
                      {g.beneficiary && <p className="text-xs text-muted-foreground mt-0.5">{g.beneficiary}</p>}
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <span className={`badge text-[10px] ${g.status === "active" ? "status-active" : g.status === "completed" ? "status-review" : "status-pending"}`}>{g.status === "active" ? t("نشط", "Active") : g.status === "completed" ? t("مكتمل", "Done") : t("معلق", "Pending")}</span>
                      <button onClick={() => deleteGrant(g.id)} className="p-1 text-muted-foreground hover:text-destructive"><Trash2 className="w-3 h-3" /></button>
                    </div>
                  </div>
                  <div className="space-y-1 mb-3">
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-muted-foreground">{t("الإنفاق", "Spent")}: <strong className="text-red-500">{g.spent.toLocaleString()}</strong> BD</span>
                      <span className="font-bold text-foreground">{pct}%</span>
                    </div>
                    <div className="w-full bg-muted rounded-full h-2">
                      <div className={`h-2 rounded-full transition-all ${pct >= 90 ? "bg-red-500" : pct >= 70 ? "bg-amber-500" : "bg-emerald-500"}`} style={{ width: `${Math.min(pct, 100)}%` }} />
                    </div>
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>{t("الميزانية", "Budget")}: <strong>{g.totalBudget.toLocaleString()}</strong> BD</span>
                      <span>{t("المتبقي", "Remaining")}: <strong className="text-emerald-600">{g.remaining.toLocaleString()}</strong> BD</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span>{new Date(g.startDate).toLocaleDateString(language === "ar" ? "ar-BH" : "en-BH")}</span>
                    <span>→</span>
                    <span>{g.endDate ? new Date(g.endDate).toLocaleDateString(language === "ar" ? "ar-BH" : "en-BH") : "—"}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ── QUARTERLY REPORTS ── */}
      {activeView === "reports" && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {["Q1 2025", "Q2 2025", "Q3 2025", "Q4 2025"].map((q, i) => {
              const qIncome = [11300, 34200, 0, 0][i];
              const qExpense = [5800, 14500, 0, 0][i];
              return (
                <div key={q} className={`rounded-2xl border p-5 ${qIncome > 0 ? "border-border bg-card" : "border-dashed border-border/50 bg-muted/10"}`}>
                  <p className="font-bold text-foreground">{q}</p>
                  {qIncome > 0 ? (
                    <>
                      <p className="text-emerald-600 font-bold mt-2">+{qIncome.toLocaleString()} BD</p>
                      <p className="text-red-500 text-sm">-{qExpense.toLocaleString()} BD</p>
                      <p className={`font-bold text-sm mt-1 ${qIncome - qExpense >= 0 ? "text-blue-600" : "text-red-600"}`}>
                        {t("صافي:", "Net:")} {(qIncome - qExpense).toLocaleString()} BD
                      </p>
                    </>
                  ) : (
                    <p className="text-muted-foreground text-sm mt-2">{t("لم يبدأ بعد", "Not started yet")}</p>
                  )}
                </div>
              );
            })}
          </div>
          <div className="rounded-2xl border border-border bg-card p-5">
            <h3 className="font-semibold text-foreground mb-4">{t("مقارنة الإيرادات والمصروفات ربع سنوياً", "Quarterly Revenue vs Expense Comparison")}</h3>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={[
                { q: "Q1 2025", income: 11300, expense: 5800 },
                { q: "Q2 2025", income: 34200, expense: 14500 },
              ]} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="q" tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} />
                <YAxis tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} />
                <Tooltip contentStyle={{ fontSize: "11px", borderRadius: "10px" }} />
                <Legend />
                <Bar dataKey="income" fill="#10b981" radius={[4, 4, 0, 0]} name={t("إيرادات", "Income")} />
                <Bar dataKey="expense" fill="#ef4444" radius={[4, 4, 0, 0]} name={t("مصروفات", "Expenses")} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Transaction Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-card rounded-2xl border border-border p-6 w-full max-w-md shadow-2xl my-4 animate-slide-in">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-foreground">{editItem ? t("تعديل المعاملة", "Edit Transaction") : t("معاملة مالية جديدة", "New Financial Transaction")}</h3>
              <button onClick={() => setShowForm(false)}><X className="w-4 h-4 text-muted-foreground" /></button>
            </div>
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-2">
                {[["income", t("إيراد", "Income")], ["expense", t("مصروف", "Expense")]].map(([val, label]) => (
                  <button key={val} onClick={() => setForm(f => ({ ...f, type: val as any, category: "" }))}
                          className={`py-2.5 rounded-xl text-sm font-semibold border-2 transition-all ${form.type === val ? "border-primary bg-primary/5 text-primary" : "border-border hover:bg-muted"}`}>
                    {label}
                  </button>
                ))}
              </div>
              <div><label className="block text-xs font-semibold mb-1 text-foreground">{t("التصنيف", "Category")} *</label>
                <select value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))} className="form-input">
                  <option value="">{t("اختر التصنيف", "Select Category")}</option>
                  {(form.type === "income" ? CATEGORIES_INCOME : CATEGORIES_EXPENSE).map(c => <option key={c} value={c}>{c}</option>)}
                </select></div>
              <div><label className="block text-xs font-semibold mb-1 text-foreground">{t("الوصف", "Description")} *</label><input type="text" value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} className="form-input" /></div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="block text-xs font-semibold mb-1 text-foreground">{t("المبلغ (BD)", "Amount (BD)")} *</label><input type="number" value={form.amount} onChange={e => setForm(f => ({ ...f, amount: e.target.value }))} className="form-input" min="0" step="0.001" /></div>
                <div><label className="block text-xs font-semibold mb-1 text-foreground">{t("التاريخ", "Date")}</label><input type="date" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} className="form-input" /></div>
              </div>
              <div><label className="block text-xs font-semibold mb-1 text-foreground">{t("الحالة", "Status")}</label>
                <select value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value as any }))} className="form-input">
                  <option value="completed">{t("مكتمل", "Completed")}</option>
                  <option value="pending">{t("معلق", "Pending")}</option>
                  <option value="cancelled">{t("ملغي", "Cancelled")}</option>
                </select></div>
              <div><label className="block text-xs font-semibold mb-1 text-foreground">{t("ملاحظات", "Notes")}</label><textarea value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} className="form-input resize-none h-16 text-sm" /></div>
            </div>
            <div className="flex gap-3 mt-5">
              <button onClick={() => setShowForm(false)} className="btn-outline flex-1">{t("إلغاء", "Cancel")}</button>
              <button onClick={handleSave} className="btn-primary flex-1 gap-2"><Check className="w-4 h-4" />{t("حفظ", "Save")}</button>
            </div>
          </div>
        </div>
      )}

      {/* Grant Fund Modal */}
      {showGrantForm && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-card rounded-2xl border border-border p-6 w-full max-w-md shadow-2xl my-4 animate-slide-in">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-foreground">{t("إضافة صندوق منحة بحثية", "Add Research Grant Fund")}</h3>
              <button onClick={() => setShowGrantForm(false)}><X className="w-4 h-4 text-muted-foreground" /></button>
            </div>
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div><label className="block text-xs font-semibold mb-1 text-foreground">{t("الاسم بالعربية", "Arabic Name")} *</label><input dir="rtl" type="text" value={grantForm.nameAr} onChange={e => setGrantForm(f => ({ ...f, nameAr: e.target.value }))} className="form-input text-sm" /></div>
                <div><label className="block text-xs font-semibold mb-1 text-foreground">{t("الاسم بالإنجليزية", "English Name")}</label><input dir="ltr" type="text" value={grantForm.nameEn} onChange={e => setGrantForm(f => ({ ...f, nameEn: e.target.value }))} className="form-input text-sm" /></div>
              </div>
              <div><label className="block text-xs font-semibold mb-1 text-foreground">{t("المستفيد", "Beneficiary")}</label><input type="text" value={grantForm.beneficiary} onChange={e => setGrantForm(f => ({ ...f, beneficiary: e.target.value }))} className="form-input text-sm" /></div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="block text-xs font-semibold mb-1 text-foreground">{t("الميزانية الكلية (BD)", "Total Budget")} *</label><input type="number" value={grantForm.totalBudget} onChange={e => setGrantForm(f => ({ ...f, totalBudget: e.target.value }))} className="form-input text-sm" /></div>
                <div><label className="block text-xs font-semibold mb-1 text-foreground">{t("المنصرف حتى الآن", "Amount Spent")}</label><input type="number" value={grantForm.spent} onChange={e => setGrantForm(f => ({ ...f, spent: e.target.value }))} className="form-input text-sm" /></div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="block text-xs font-semibold mb-1 text-foreground">{t("تاريخ البدء", "Start Date")}</label><input type="date" value={grantForm.startDate} onChange={e => setGrantForm(f => ({ ...f, startDate: e.target.value }))} className="form-input text-sm" /></div>
                <div><label className="block text-xs font-semibold mb-1 text-foreground">{t("تاريخ الانتهاء", "End Date")}</label><input type="date" value={grantForm.endDate} onChange={e => setGrantForm(f => ({ ...f, endDate: e.target.value }))} className="form-input text-sm" /></div>
              </div>
              <div><label className="block text-xs font-semibold mb-1 text-foreground">{t("الحالة", "Status")}</label>
                <select value={grantForm.status} onChange={e => setGrantForm(f => ({ ...f, status: e.target.value }))} className="form-input text-sm">
                  <option value="active">{t("نشط", "Active")}</option>
                  <option value="pending">{t("معلق", "Pending")}</option>
                  <option value="completed">{t("مكتمل", "Completed")}</option>
                </select></div>
            </div>
            <div className="flex gap-3 mt-5">
              <button onClick={() => setShowGrantForm(false)} className="btn-outline flex-1">{t("إلغاء", "Cancel")}</button>
              <button onClick={handleGrantSave} className="btn-primary flex-1 gap-2"><Check className="w-4 h-4" />{t("إنشاء الصندوق", "Create Fund")}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
