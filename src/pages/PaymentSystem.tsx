import { useState } from "react";
import { CreditCard, Plus, Check, X, Download, Printer, Eye, DollarSign, TrendingUp, Clock, FileText, Search, Filter, Receipt } from "lucide-react";
import { useApp } from "@/contexts/AppContext";
import brainsLogo from "@/assets/brains-logo.jpeg";

interface Payment {
  id: string;
  invoiceNumber: string;
  payerName: string;
  payerEmail: string;
  payerPhone?: string;
  type: "membership" | "course" | "event" | "donation" | "other";
  description: string;
  amount: number;
  currency: "BHD" | "USD";
  status: "pending" | "paid" | "failed" | "refunded" | "cancelled";
  method: "cash" | "bank_transfer" | "cheque" | "online" | "pos";
  dueDate: string;
  paidDate?: string;
  notes?: string;
  receiptNumber?: string;
  membershipPeriod?: string;
  taxAmount?: number;
  discountAmount?: number;
}

const TYPE_CONFIG = {
  membership: { ar: "رسوم عضوية", en: "Membership Fee", icon: "👤", color: "bg-blue-500/10 text-blue-600" },
  course: { ar: "رسوم دورة", en: "Course Fee", icon: "🎓", color: "bg-purple-500/10 text-purple-600" },
  event: { ar: "تسجيل فعالية", en: "Event Registration", icon: "📅", color: "bg-teal-500/10 text-teal-600" },
  donation: { ar: "تبرع", en: "Donation", icon: "❤️", color: "bg-rose-500/10 text-rose-600" },
  other: { ar: "أخرى", en: "Other", icon: "📋", color: "bg-gray-500/10 text-gray-600" },
};

const STATUS_CONFIG = {
  pending: { ar: "معلق", en: "Pending", cls: "status-pending" },
  paid: { ar: "مدفوع", en: "Paid", cls: "status-active" },
  failed: { ar: "فشل", en: "Failed", cls: "status-inactive" },
  refunded: { ar: "مسترد", en: "Refunded", cls: "status-review" },
  cancelled: { ar: "ملغي", en: "Cancelled", cls: "status-inactive" },
};

const METHOD_CONFIG = {
  cash: { ar: "نقدي", en: "Cash" },
  bank_transfer: { ar: "تحويل بنكي", en: "Bank Transfer" },
  cheque: { ar: "شيك", en: "Cheque" },
  online: { ar: "دفع إلكتروني", en: "Online" },
  pos: { ar: "نقطة بيع", en: "POS" },
};

const STORAGE_KEY = "brains_payments";

function generateInvoiceNumber() {
  const y = new Date().getFullYear();
  const m = String(new Date().getMonth() + 1).padStart(2, "0");
  const r = Math.floor(Math.random() * 9000 + 1000);
  return `INV-${y}${m}-${r}`;
}

function generateReceiptNumber() {
  const r = Math.floor(Math.random() * 900000 + 100000);
  return `RCP-${r}`;
}

const SAMPLE_PAYMENTS: Payment[] = [
  { id: "p1", invoiceNumber: "INV-202506-1001", payerName: "د. أحمد محمد الشيخ", payerEmail: "ahmed@example.com", type: "membership", description: "رسوم العضوية السنوية - عضو باحث 2025", amount: 50, currency: "BHD", status: "paid", method: "bank_transfer", dueDate: "2025-06-01", paidDate: "2025-06-03", receiptNumber: "RCP-501234", membershipPeriod: "2025-2026" },
  { id: "p2", invoiceNumber: "INV-202506-1002", payerName: "م. فاطمة علي النعيمي", payerEmail: "fatima@example.com", type: "course", description: "دورة تعلم الآلة للباحثين", amount: 150, currency: "BHD", status: "paid", method: "online", dueDate: "2025-07-01", paidDate: "2025-06-28", receiptNumber: "RCP-501235", discountAmount: 15 },
  { id: "p3", invoiceNumber: "INV-202506-1003", payerName: "خالد محمد الجفيري", payerEmail: "khalid@example.com", type: "event", description: "تسجيل في مؤتمر البحرين للابتكار 2025", amount: 75, currency: "BHD", status: "pending", method: "cash", dueDate: "2025-08-10" },
  { id: "p4", invoiceNumber: "INV-202506-1004", payerName: "سارة القحطاني", payerEmail: "sara@example.com", type: "membership", description: "رسوم العضوية - عضو طالب 2025", amount: 20, currency: "BHD", status: "pending", method: "bank_transfer", dueDate: "2025-06-30" },
  { id: "p5", invoiceNumber: "INV-202506-1005", payerName: "مؤسسة التميز للأبحاث", payerEmail: "corp@tamiz.bh", type: "donation", description: "تبرع لصندوق المنح البحثية", amount: 1000, currency: "BHD", status: "paid", method: "cheque", dueDate: "2025-05-15", paidDate: "2025-05-14", receiptNumber: "RCP-501236" },
];

function getPayments(): Payment[] {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored) return JSON.parse(stored);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(SAMPLE_PAYMENTS));
  return SAMPLE_PAYMENTS;
}
function savePayments(data: Payment[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  window.dispatchEvent(new Event("brains_data_changed"));
}

const EMPTY_FORM: Partial<Payment> = {
  payerName: "", payerEmail: "", payerPhone: "", type: "membership", description: "",
  amount: 0, currency: "BHD", status: "pending", method: "cash",
  dueDate: new Date().toISOString().split("T")[0], notes: "",
};

export default function PaymentSystem() {
  const { t, language } = useApp();
  const [payments, setPayments] = useState<Payment[]>(getPayments);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterType, setFilterType] = useState("all");
  const [showForm, setShowForm] = useState(false);
  const [editItem, setEditItem] = useState<Payment | null>(null);
  const [previewInvoice, setPreviewInvoice] = useState<Payment | null>(null);
  const [form, setForm] = useState<Partial<Payment>>(EMPTY_FORM);

  const filtered = payments.filter(p => {
    const matchSearch = p.payerName.toLowerCase().includes(search.toLowerCase()) ||
      p.invoiceNumber.toLowerCase().includes(search.toLowerCase()) ||
      p.description.toLowerCase().includes(search.toLowerCase());
    const matchStatus = filterStatus === "all" || p.status === filterStatus;
    const matchType = filterType === "all" || p.type === filterType;
    return matchSearch && matchStatus && matchType;
  });

  const stats = {
    totalPaid: payments.filter(p => p.status === "paid").reduce((s, p) => s + p.amount, 0),
    totalPending: payments.filter(p => p.status === "pending").reduce((s, p) => s + p.amount, 0),
    totalCount: payments.length,
    paidCount: payments.filter(p => p.status === "paid").length,
  };

  const openAdd = () => { setEditItem(null); setForm({ ...EMPTY_FORM }); setShowForm(true); };
  const openEdit = (p: Payment) => { setEditItem(p); setForm({ ...p }); setShowForm(true); };

  const handleSave = () => {
    if (!form.payerName?.trim() || !form.amount) return;
    if (editItem) {
      const updated = payments.map(p => p.id === editItem.id ? { ...p, ...form } as Payment : p);
      setPayments(updated); savePayments(updated);
    } else {
      const newP: Payment = {
        ...form as Payment,
        id: `pay_${Date.now()}`,
        invoiceNumber: generateInvoiceNumber(),
        receiptNumber: form.status === "paid" ? generateReceiptNumber() : undefined,
      };
      const updated = [newP, ...payments];
      setPayments(updated); savePayments(updated);
    }
    setShowForm(false);
  };

  const markAsPaid = (id: string) => {
    const updated = payments.map(p => p.id === id ? { ...p, status: "paid" as const, paidDate: new Date().toISOString().split("T")[0], receiptNumber: generateReceiptNumber() } : p);
    setPayments(updated); savePayments(updated);
  };

  const handleDelete = (id: string) => {
    if (!confirm(t("حذف هذه المعاملة؟", "Delete this payment?"))) return;
    const updated = payments.filter(p => p.id !== id);
    setPayments(updated); savePayments(updated);
  };

  const handlePrint = () => window.print();

  const exportCSV = () => {
    const headers = ["Invoice#,Payer,Type,Description,Amount,Currency,Status,Method,Due Date,Paid Date"];
    const rows = payments.map(p =>
      `${p.invoiceNumber},"${p.payerName}",${p.type},"${p.description}",${p.amount},${p.currency},${p.status},${p.method},${p.dueDate},${p.paidDate || ""}`
    );
    const blob = new Blob([[...headers, ...rows].join("\n")], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = "BRAINS_Payments.csv"; a.click();
  };

  const net = stats.totalPaid - payments.filter(p => p.status === "refunded").reduce((s, p) => s + p.amount, 0);

  return (
    <div className="space-y-6 animate-slide-in">
      <div className="page-header flex flex-col sm:flex-row sm:items-center gap-4">
        <div>
          <h1 className="section-title flex items-center gap-2">
            <CreditCard className="w-6 h-6 text-primary" />
            {t("نظام الدفع والفواتير", "Payment & Invoicing System")}
          </h1>
          <p className="section-subtitle">{t("إدارة رسوم العضويات والدورات والفعاليات مع إصدار فواتير رقمية احترافية", "Manage memberships, courses & event fees with professional digital invoices")}</p>
        </div>
        <div className="flex gap-2 sm:ms-auto">
          <button onClick={exportCSV} className="btn-outline text-sm py-2 gap-1"><Download className="w-4 h-4" />{t("تصدير CSV", "Export CSV")}</button>
          <button onClick={openAdd} className="btn-primary text-sm py-2 gap-1"><Plus className="w-4 h-4" />{t("فاتورة جديدة", "New Invoice")}</button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { icon: TrendingUp, label: t("إجمالي المحصّل", "Total Collected"), value: `${stats.totalPaid.toLocaleString()} BD`, color: "text-emerald-600", bg: "bg-emerald-500/10" },
          { icon: Clock, label: t("مستحق السداد", "Pending"), value: `${stats.totalPending.toLocaleString()} BD`, color: "text-amber-600", bg: "bg-amber-500/10" },
          { icon: DollarSign, label: t("صافي الإيراد", "Net Revenue"), value: `${net.toLocaleString()} BD`, color: "text-blue-600", bg: "bg-blue-500/10" },
          { icon: FileText, label: t("إجمالي الفواتير", "Total Invoices"), value: `${stats.paidCount}/${stats.totalCount}`, color: "text-purple-600", bg: "bg-purple-500/10" },
        ].map(s => (
          <div key={s.label} className="stat-card">
            <div className={`w-11 h-11 rounded-xl ${s.bg} flex items-center justify-center mb-3`}><s.icon className={`w-5 h-5 ${s.color}`} /></div>
            <p className={`text-xl font-bold ${s.color}`}>{s.value}</p>
            <p className="text-xs text-muted-foreground">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute start-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input type="text" placeholder={t("بحث بالاسم أو رقم الفاتورة...", "Search by name or invoice number...")} value={search} onChange={e => setSearch(e.target.value)} className="form-input ps-9 py-2.5 text-sm" />
        </div>
        <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} className="form-input py-2.5 text-sm w-full sm:w-36">
          <option value="all">{t("جميع الحالات", "All Status")}</option>
          {Object.entries(STATUS_CONFIG).map(([k, v]) => <option key={k} value={k}>{t(v.ar, v.en)}</option>)}
        </select>
        <select value={filterType} onChange={e => setFilterType(e.target.value)} className="form-input py-2.5 text-sm w-full sm:w-40">
          <option value="all">{t("جميع الأنواع", "All Types")}</option>
          {Object.entries(TYPE_CONFIG).map(([k, v]) => <option key={k} value={k}>{t(v.ar, v.en)}</option>)}
        </select>
      </div>

      {/* Table */}
      <div className="rounded-2xl border border-border bg-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr>
                <th>{t("رقم الفاتورة", "Invoice#")}</th>
                <th>{t("الدافع", "Payer")}</th>
                <th>{t("النوع", "Type")}</th>
                <th>{t("الوصف", "Description")}</th>
                <th>{t("المبلغ", "Amount")}</th>
                <th>{t("الحالة", "Status")}</th>
                <th>{t("طريقة الدفع", "Method")}</th>
                <th>{t("تاريخ الاستحقاق", "Due Date")}</th>
                <th>{t("إجراءات", "Actions")}</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(pay => {
                const typeConf = TYPE_CONFIG[pay.type];
                const statusConf = STATUS_CONFIG[pay.status];
                const methodConf = METHOD_CONFIG[pay.method];
                return (
                  <tr key={pay.id}>
                    <td>
                      <div>
                        <p className="text-xs font-mono font-semibold text-foreground">{pay.invoiceNumber}</p>
                        {pay.receiptNumber && <p className="text-[10px] text-emerald-600 font-mono">{pay.receiptNumber}</p>}
                      </div>
                    </td>
                    <td>
                      <div>
                        <p className="text-sm font-semibold text-foreground">{pay.payerName}</p>
                        <p className="text-xs text-muted-foreground">{pay.payerEmail}</p>
                      </div>
                    </td>
                    <td>
                      <span className={`badge text-xs ${typeConf.color}`}>{typeConf.icon} {t(typeConf.ar, typeConf.en)}</span>
                    </td>
                    <td><p className="text-xs text-foreground max-w-32 truncate" title={pay.description}>{pay.description}</p></td>
                    <td>
                      <div>
                        <p className="text-sm font-bold text-foreground">{pay.amount.toLocaleString()} <span className="text-xs text-muted-foreground">{pay.currency}</span></p>
                        {pay.discountAmount && <p className="text-[10px] text-emerald-600">-{pay.discountAmount} {t("خصم", "discount")}</p>}
                      </div>
                    </td>
                    <td><span className={`badge text-xs ${statusConf.cls}`}>{t(statusConf.ar, statusConf.en)}</span></td>
                    <td><span className="text-xs text-muted-foreground">{t(methodConf.ar, methodConf.en)}</span></td>
                    <td>
                      <div>
                        <p className="text-xs text-foreground">{new Date(pay.dueDate).toLocaleDateString(language === "ar" ? "ar-BH" : "en-BH")}</p>
                        {pay.paidDate && <p className="text-[10px] text-emerald-600">✓ {new Date(pay.paidDate).toLocaleDateString(language === "ar" ? "ar-BH" : "en-BH")}</p>}
                      </div>
                    </td>
                    <td>
                      <div className="flex items-center gap-1">
                        <button onClick={() => setPreviewInvoice(pay)} className="p-1.5 rounded-lg hover:bg-primary/10 text-muted-foreground hover:text-primary" title={t("عرض الفاتورة", "View Invoice")}><Eye className="w-3.5 h-3.5" /></button>
                        {pay.status === "pending" && (
                          <button onClick={() => markAsPaid(pay.id)} className="p-1.5 rounded-lg hover:bg-emerald-500/10 text-muted-foreground hover:text-emerald-600" title={t("تعليم كمدفوع", "Mark as Paid")}><Check className="w-3.5 h-3.5" /></button>
                        )}
                        <button onClick={() => openEdit(pay)} className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground"><Receipt className="w-3.5 h-3.5" /></button>
                        <button onClick={() => handleDelete(pay.id)} className="p-1.5 rounded-lg hover:bg-red-500/10 text-muted-foreground hover:text-destructive"><X className="w-3.5 h-3.5" /></button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {filtered.length === 0 && (
          <div className="text-center py-14 text-muted-foreground">
            <CreditCard className="w-12 h-12 mx-auto mb-3 opacity-20" />
            <p className="text-sm">{t("لا توجد فواتير", "No invoices found")}</p>
          </div>
        )}
      </div>

      {/* Invoice Preview Modal */}
      {previewInvoice && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl w-full max-w-2xl shadow-2xl my-4" id="invoice-print">
            <div className="flex items-center justify-between p-4 border-b border-gray-200 print:hidden">
              <h3 className="font-bold text-gray-800">{t("معاينة الفاتورة", "Invoice Preview")}</h3>
              <div className="flex gap-2">
                <button onClick={handlePrint} className="flex items-center gap-1.5 px-3 py-2 bg-gray-100 rounded-xl text-gray-700 text-sm hover:bg-gray-200">
                  <Printer className="w-3.5 h-3.5" />{t("طباعة", "Print")}
                </button>
                <button onClick={() => setPreviewInvoice(null)} className="p-2 hover:bg-gray-100 rounded-xl"><X className="w-4 h-4 text-gray-500" /></button>
              </div>
            </div>

            {/* Invoice Design */}
            <div className="p-8">
              {/* Header */}
              <div className="flex items-start justify-between mb-8">
                <div className="flex items-center gap-3">
                  <img src={brainsLogo} alt="BRAINS" className="w-16 h-16 rounded-xl object-contain bg-gray-50 p-1 border" />
                  <div>
                    <h2 className="text-xl font-extrabold text-gray-900">BRAINS</h2>
                    <p className="text-xs text-gray-500">{t("الجمعية البحرينية للباحثين والمخترعين", "Bahrain Researchers And Inventors Society")}</p>
                    <p className="text-xs text-gray-400">info@brains.bh | +973 1700 1234</p>
                    <p className="text-xs text-gray-400">{t("المنامة، مملكة البحرين", "Manama, Kingdom of Bahrain")}</p>
                  </div>
                </div>
                <div className="text-end">
                  <div className={`inline-block px-4 py-1.5 rounded-xl text-sm font-bold mb-2 ${previewInvoice.status === "paid" ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"}`}>
                    {previewInvoice.status === "paid" ? t("✅ مدفوع", "✅ PAID") : t("⏳ معلق", "⏳ PENDING")}
                  </div>
                  <p className="text-2xl font-extrabold text-gray-900">{t("فاتورة", "INVOICE")}</p>
                  <p className="text-sm font-mono text-gray-600 mt-1">{previewInvoice.invoiceNumber}</p>
                  {previewInvoice.receiptNumber && (
                    <p className="text-xs font-mono text-emerald-600">{t("إيصال:", "Receipt:")} {previewInvoice.receiptNumber}</p>
                  )}
                </div>
              </div>

              <div className="w-full h-px bg-gradient-to-r from-blue-600 to-teal-500 mb-6" />

              {/* Billing Info */}
              <div className="grid grid-cols-2 gap-6 mb-6">
                <div>
                  <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">{t("فاتورة إلى", "Bill To")}</p>
                  <p className="text-base font-bold text-gray-900">{previewInvoice.payerName}</p>
                  <p className="text-sm text-gray-600">{previewInvoice.payerEmail}</p>
                  {previewInvoice.payerPhone && <p className="text-sm text-gray-600">{previewInvoice.payerPhone}</p>}
                  {previewInvoice.membershipPeriod && <p className="text-xs text-blue-600 mt-1">{t("فترة العضوية:", "Membership Period:")} {previewInvoice.membershipPeriod}</p>}
                </div>
                <div>
                  <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">{t("تفاصيل", "Details")}</p>
                  <div className="space-y-1">
                    <div className="flex justify-between text-sm"><span className="text-gray-500">{t("تاريخ الإصدار:", "Issue Date:")}</span><span className="font-medium text-gray-800">{new Date().toLocaleDateString()}</span></div>
                    <div className="flex justify-between text-sm"><span className="text-gray-500">{t("تاريخ الاستحقاق:", "Due Date:")}</span><span className="font-medium text-gray-800">{new Date(previewInvoice.dueDate).toLocaleDateString()}</span></div>
                    <div className="flex justify-between text-sm"><span className="text-gray-500">{t("طريقة الدفع:", "Payment Method:")}</span><span className="font-medium text-gray-800">{t(METHOD_CONFIG[previewInvoice.method].ar, METHOD_CONFIG[previewInvoice.method].en)}</span></div>
                    {previewInvoice.paidDate && <div className="flex justify-between text-sm"><span className="text-gray-500">{t("تاريخ الدفع:", "Paid Date:")}</span><span className="font-medium text-emerald-600">{new Date(previewInvoice.paidDate).toLocaleDateString()}</span></div>}
                  </div>
                </div>
              </div>

              {/* Items Table */}
              <table className="w-full mb-6">
                <thead>
                  <tr className="bg-gray-100">
                    <th className="text-start p-2 text-xs font-semibold text-gray-600 rounded-s-lg">{t("الوصف", "Description")}</th>
                    <th className="text-center p-2 text-xs font-semibold text-gray-600">{t("الكمية", "Qty")}</th>
                    <th className="text-end p-2 text-xs font-semibold text-gray-600 rounded-e-lg">{t("المبلغ", "Amount")}</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-gray-100">
                    <td className="p-3">
                      <p className="text-sm font-medium text-gray-800">{previewInvoice.description}</p>
                      <p className="text-xs text-gray-500">{t(TYPE_CONFIG[previewInvoice.type].ar, TYPE_CONFIG[previewInvoice.type].en)}</p>
                    </td>
                    <td className="p-3 text-center text-sm text-gray-700">1</td>
                    <td className="p-3 text-end text-sm font-bold text-gray-800">{previewInvoice.amount.toLocaleString()} {previewInvoice.currency}</td>
                  </tr>
                </tbody>
              </table>

              {/* Totals */}
              <div className="flex justify-end mb-6">
                <div className="w-64 space-y-2">
                  <div className="flex justify-between text-sm"><span className="text-gray-500">{t("المجموع الفرعي:", "Subtotal:")}</span><span className="text-gray-800">{previewInvoice.amount.toLocaleString()} {previewInvoice.currency}</span></div>
                  {previewInvoice.discountAmount && <div className="flex justify-between text-sm text-emerald-600"><span>{t("الخصم:", "Discount:")}</span><span>-{previewInvoice.discountAmount} {previewInvoice.currency}</span></div>}
                  {previewInvoice.taxAmount && <div className="flex justify-between text-sm"><span className="text-gray-500">{t("الضريبة (VAT):", "Tax (VAT):")}</span><span className="text-gray-800">{previewInvoice.taxAmount} {previewInvoice.currency}</span></div>}
                  <div className="w-full h-px bg-gray-300" />
                  <div className="flex justify-between text-base font-bold">
                    <span className="text-gray-800">{t("المجموع الكلي:", "Total:")}</span>
                    <span className="text-blue-700">
                      {(previewInvoice.amount - (previewInvoice.discountAmount || 0) + (previewInvoice.taxAmount || 0)).toLocaleString()} {previewInvoice.currency}
                    </span>
                  </div>
                </div>
              </div>

              {/* Notes */}
              {previewInvoice.notes && (
                <div className="bg-gray-50 rounded-xl p-3 mb-4">
                  <p className="text-xs text-gray-500 font-semibold mb-1">{t("ملاحظات:", "Notes:")}</p>
                  <p className="text-xs text-gray-700">{previewInvoice.notes}</p>
                </div>
              )}

              <div className="w-full h-px bg-gradient-to-r from-blue-600 to-teal-500 mb-4" />
              <p className="text-center text-xs text-gray-400">{t("شكراً لدعمكم مجتمع البحث والابتكار في مملكة البحرين | BRAINS - الجمعية البحرينية للباحثين والمخترعين", "Thank you for supporting research & innovation in Bahrain | BRAINS Society")}</p>
            </div>
          </div>
        </div>
      )}

      {/* Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-card rounded-2xl border border-border p-6 w-full max-w-lg shadow-2xl my-4 animate-slide-in">
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-bold text-foreground text-lg">{editItem ? t("تعديل الفاتورة", "Edit Invoice") : t("فاتورة جديدة", "New Invoice")}</h3>
              <button onClick={() => setShowForm(false)}><X className="w-4 h-4 text-muted-foreground" /></button>
            </div>
            <div className="space-y-3 max-h-[65vh] overflow-y-auto">
              <div className="grid grid-cols-2 gap-3">
                <div><label className="block text-xs font-semibold mb-1 text-foreground">{t("اسم الدافع", "Payer Name")} *</label><input type="text" value={form.payerName || ""} onChange={e => setForm(f => ({ ...f, payerName: e.target.value }))} className="form-input text-sm" /></div>
                <div><label className="block text-xs font-semibold mb-1 text-foreground">{t("البريد الإلكتروني", "Email")} *</label><input type="email" dir="ltr" value={form.payerEmail || ""} onChange={e => setForm(f => ({ ...f, payerEmail: e.target.value }))} className="form-input text-sm" /></div>
              </div>
              <div><label className="block text-xs font-semibold mb-1 text-foreground">{t("رقم الهاتف", "Phone")}</label><input type="tel" dir="ltr" value={form.payerPhone || ""} onChange={e => setForm(f => ({ ...f, payerPhone: e.target.value }))} className="form-input text-sm" /></div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="block text-xs font-semibold mb-1 text-foreground">{t("نوع الفاتورة", "Type")}</label>
                  <select value={form.type || "membership"} onChange={e => setForm(f => ({ ...f, type: e.target.value as any }))} className="form-input text-sm">
                    {Object.entries(TYPE_CONFIG).map(([k, v]) => <option key={k} value={k}>{t(v.ar, v.en)}</option>)}
                  </select></div>
                <div><label className="block text-xs font-semibold mb-1 text-foreground">{t("طريقة الدفع", "Method")}</label>
                  <select value={form.method || "cash"} onChange={e => setForm(f => ({ ...f, method: e.target.value as any }))} className="form-input text-sm">
                    {Object.entries(METHOD_CONFIG).map(([k, v]) => <option key={k} value={k}>{t(v.ar, v.en)}</option>)}
                  </select></div>
              </div>
              <div><label className="block text-xs font-semibold mb-1 text-foreground">{t("وصف الفاتورة", "Description")} *</label><input type="text" value={form.description || ""} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} className="form-input text-sm" /></div>
              <div className="grid grid-cols-3 gap-3">
                <div><label className="block text-xs font-semibold mb-1 text-foreground">{t("المبلغ", "Amount")} *</label><input type="number" value={form.amount || 0} onChange={e => setForm(f => ({ ...f, amount: Number(e.target.value) }))} className="form-input text-sm" /></div>
                <div><label className="block text-xs font-semibold mb-1 text-foreground">{t("الخصم", "Discount")}</label><input type="number" value={form.discountAmount || 0} onChange={e => setForm(f => ({ ...f, discountAmount: Number(e.target.value) }))} className="form-input text-sm" /></div>
                <div><label className="block text-xs font-semibold mb-1 text-foreground">{t("الحالة", "Status")}</label>
                  <select value={form.status || "pending"} onChange={e => setForm(f => ({ ...f, status: e.target.value as any }))} className="form-input text-sm">
                    {Object.entries(STATUS_CONFIG).map(([k, v]) => <option key={k} value={k}>{t(v.ar, v.en)}</option>)}
                  </select></div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="block text-xs font-semibold mb-1 text-foreground">{t("تاريخ الاستحقاق", "Due Date")}</label><input type="date" value={form.dueDate || ""} onChange={e => setForm(f => ({ ...f, dueDate: e.target.value }))} className="form-input text-sm" /></div>
                {form.status === "paid" && <div><label className="block text-xs font-semibold mb-1 text-foreground">{t("تاريخ الدفع", "Paid Date")}</label><input type="date" value={form.paidDate || ""} onChange={e => setForm(f => ({ ...f, paidDate: e.target.value }))} className="form-input text-sm" /></div>}
              </div>
              {form.type === "membership" && (
                <div><label className="block text-xs font-semibold mb-1 text-foreground">{t("فترة العضوية", "Membership Period")}</label><input type="text" value={form.membershipPeriod || ""} onChange={e => setForm(f => ({ ...f, membershipPeriod: e.target.value }))} className="form-input text-sm" placeholder="2025-2026" /></div>
              )}
              <div><label className="block text-xs font-semibold mb-1 text-foreground">{t("ملاحظات", "Notes")}</label><textarea value={form.notes || ""} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} className="form-input resize-none h-16 text-sm" /></div>
            </div>
            <div className="flex gap-3 mt-5">
              <button onClick={() => setShowForm(false)} className="btn-outline flex-1">{t("إلغاء", "Cancel")}</button>
              <button onClick={handleSave} className="btn-primary flex-1 gap-2"><Check className="w-4 h-4" />{editItem ? t("تحديث", "Update") : t("إنشاء فاتورة", "Create Invoice")}</button>
            </div>
          </div>
        </div>
      )}

      {/* Print Styles */}
      <style>{`@media print { body * { visibility: hidden; } #invoice-print, #invoice-print * { visibility: visible !important; } #invoice-print { position: fixed; inset: 0; background: white; } .print\\:hidden { display: none !important; } }`}</style>
    </div>
  );
}
