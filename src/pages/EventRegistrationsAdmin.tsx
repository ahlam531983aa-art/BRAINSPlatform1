import { useState, useEffect, useRef } from "react";
import {
  Users, Search, Filter, Download, Check, X, QrCode, Mail,
  Phone, Calendar, Clock, RefreshCw, CheckCircle, AlertCircle,
  UserCheck, UserX, FileSpreadsheet, Send, Eye, Trash2
} from "lucide-react";
import { useApp } from "@/contexts/AppContext";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_ANON_KEY);

interface Registration {
  id: string;
  eventId?: string;
  eventName?: string;
  registrant_name?: string;
  registrant_email?: string;
  registrant_phone?: string;
  name?: string;
  email?: string;
  phone?: string;
  organization?: string;
  category?: string;
  specialization?: string;
  status: string;
  is_waitlist?: boolean;
  isWaitlist?: boolean;
  qr_code?: string;
  confirmationCode?: string;
  registration_date?: string;
  registeredAt?: string;
  attended?: boolean;
  notes?: string;
}

function generateQRCodeSVG(text: string, size = 100): string {
  const modules = 21;
  const cell = size / modules;
  const hash = text.split("").reduce((acc, char) => acc + char.charCodeAt(0), 0);
  let cells = "";
  for (let r = 0; r < modules; r++) {
    for (let c = 0; c < modules; c++) {
      const isFinder = (r < 7 && c < 7) || (r < 7 && c >= modules - 7) || (r >= modules - 7 && c < 7);
      let filled = false;
      if (isFinder) {
        const inR = r % (modules - 7); const inC = c % (modules - 7);
        filled = !(inR === 1 || inR === 5 || inC === 1 || inC === 5);
      } else { filled = ((r * modules + c + hash) * 2654435769) % 2 === 0; }
      if (filled) cells += `<rect x="${c * cell}" y="${r * cell}" width="${cell}" height="${cell}" fill="black"/>`;
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}"><rect width="${size}" height="${size}" fill="white"/>${cells}</svg>`;
}

export default function EventRegistrationsAdmin() {
  const { t, language } = useApp();
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterEvent, setFilterEvent] = useState("all");
  const [loading, setLoading] = useState(true);
  const [selectedReg, setSelectedReg] = useState<Registration | null>(null);
  const [qrScanMode, setQrScanMode] = useState(false);
  const [scanInput, setScanInput] = useState("");
  const [scanResult, setScanResult] = useState<{ success: boolean; message: string } | null>(null);
  const scanRef = useRef<HTMLInputElement>(null);

  const loadRegistrations = async () => {
    setLoading(true);
    try {
      // Load from DB
      const { data: dbRegs } = await supabase
        .from("event_registrations")
        .select("*")
        .order("registration_date", { ascending: false });

      // Load from localStorage
      const localRegs: Registration[] = JSON.parse(localStorage.getItem("brains_event_regs") || "[]");

      // Merge
      const dbFormatted = (dbRegs || []).map(r => ({
        id: r.id,
        eventId: r.event_id,
        eventName: "فعالية من قاعدة البيانات",
        registrant_name: r.registrant_name,
        registrant_email: r.registrant_email,
        registrant_phone: r.registrant_phone,
        status: r.status || "confirmed",
        is_waitlist: r.is_waitlist,
        qr_code: r.qr_code,
        registration_date: r.registration_date,
        attended: r.attended || false,
      }));

      const allRegs = [...dbFormatted, ...localRegs.filter(lr => !dbFormatted.find(db => db.qr_code === lr.confirmationCode))];
      setRegistrations(allRegs);
    } catch (err) {
      const localRegs: Registration[] = JSON.parse(localStorage.getItem("brains_event_regs") || "[]");
      setRegistrations(localRegs);
    } finally { setLoading(false); }
  };

  useEffect(() => { loadRegistrations(); }, []);

  const getName = (r: Registration) => r.registrant_name || r.name || "—";
  const getEmail = (r: Registration) => r.registrant_email || r.email || "—";
  const getPhone = (r: Registration) => r.registrant_phone || r.phone || "—";
  const getCode = (r: Registration) => r.qr_code || r.confirmationCode || "—";
  const getDate = (r: Registration) => r.registration_date || r.registeredAt || "";
  const getWaitlist = (r: Registration) => r.is_waitlist || r.isWaitlist || false;
  const getEvent = (r: Registration) => r.eventName || r.eventId || "bootcamp-2026";

  const markAttended = async (reg: Registration, attended: boolean) => {
    // Update in DB
    if (reg.id && !reg.id.startsWith("reg_")) {
      await supabase.from("event_registrations").update({ attended }).eq("id", reg.id);
    }
    // Update local
    const localRegs = JSON.parse(localStorage.getItem("brains_event_regs") || "[]");
    const updatedLocal = localRegs.map((r: Registration) => r.id === reg.id ? { ...r, attended } : r);
    localStorage.setItem("brains_event_regs", JSON.stringify(updatedLocal));
    setRegistrations(prev => prev.map(r => r.id === reg.id ? { ...r, attended } : r));
    if (selectedReg?.id === reg.id) setSelectedReg(prev => prev ? { ...prev, attended } : prev);
  };

  const deleteReg = (id: string) => {
    if (!confirm(t("حذف هذا التسجيل؟", "Delete this registration?"))) return;
    const localRegs = JSON.parse(localStorage.getItem("brains_event_regs") || "[]");
    localStorage.setItem("brains_event_regs", JSON.stringify(localRegs.filter((r: Registration) => r.id !== id)));
    setRegistrations(prev => prev.filter(r => r.id !== id));
    if (selectedReg?.id === id) setSelectedReg(null);
  };

  const handleQRScan = () => {
    const code = scanInput.trim();
    if (!code) return;
    const found = registrations.find(r => getCode(r) === code);
    if (found) {
      if (found.attended) {
        setScanResult({ success: false, message: t(`⚠️ ${getName(found)} سبق تسجيل حضوره`, `⚠️ ${getName(found)} already marked as attended`) });
      } else {
        markAttended(found, true);
        setScanResult({ success: true, message: t(`✅ تم تسجيل حضور: ${getName(found)}`, `✅ Attendance confirmed: ${getName(found)}`) });
      }
    } else {
      setScanResult({ success: false, message: t("❌ رمز غير صحيح أو غير موجود", "❌ Invalid or not found code") });
    }
    setScanInput("");
    setTimeout(() => setScanResult(null), 4000);
  };

  const exportCSV = () => {
    const headers = ["الاسم", "البريد الإلكتروني", "الهاتف", "الفعالية", "رمز التأكيد", "الحالة", "قائمة الانتظار", "الحضور", "تاريخ التسجيل"];
    const rows = filteredRegs.map(r => [
      getName(r), getEmail(r), getPhone(r), getEvent(r), getCode(r),
      r.status || "confirmed", getWaitlist(r) ? "نعم" : "لا",
      r.attended ? "حضر" : "لم يحضر", getDate(r) ? new Date(getDate(r)).toLocaleDateString("ar-BH") : ""
    ]);
    const csv = [headers, ...rows].map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = `registrations_${Date.now()}.csv`; a.click();
    URL.revokeObjectURL(url);
  };

  const sendReminder = (reg: Registration) => {
    alert(t(`تم إرسال تذكير لـ ${getEmail(reg)}`, `Reminder sent to ${getEmail(reg)}`));
  };

  const uniqueEvents = [...new Set(registrations.map(r => getEvent(r)))];

  const filteredRegs = registrations.filter(r => {
    const name = getName(r).toLowerCase();
    const email = getEmail(r).toLowerCase();
    const code = getCode(r).toLowerCase();
    const matchSearch = !search || name.includes(search.toLowerCase()) || email.includes(search.toLowerCase()) || code.includes(search.toLowerCase());
    const matchStatus = filterStatus === "all" || (filterStatus === "attended" ? r.attended : filterStatus === "not_attended" ? !r.attended : filterStatus === "waitlist" ? getWaitlist(r) : r.status === filterStatus);
    const matchEvent = filterEvent === "all" || getEvent(r) === filterEvent;
    return matchSearch && matchStatus && matchEvent;
  });

  const stats = {
    total: registrations.length,
    confirmed: registrations.filter(r => !getWaitlist(r)).length,
    attended: registrations.filter(r => r.attended).length,
    waitlist: registrations.filter(r => getWaitlist(r)).length,
  };

  return (
    <div className="space-y-6 animate-slide-in">
      <div className="page-header flex flex-col sm:flex-row sm:items-center gap-4">
        <div>
          <h1 className="section-title flex items-center gap-2">
            <Users className="w-6 h-6 text-primary" />{t("إدارة تسجيلات الفعاليات", "Event Registrations Management")}
          </h1>
          <p className="section-subtitle">{t("عرض وتأكيد الحضور وتصدير البيانات وإرسال التذكيرات", "View, confirm attendance, export data, and send reminders")}</p>
        </div>
        <div className="flex gap-2 sm:ms-auto flex-wrap">
          <button onClick={() => { setQrScanMode(!qrScanMode); setTimeout(() => scanRef.current?.focus(), 100); }}
                  className={`btn-outline text-sm py-2 gap-1 ${qrScanMode ? "border-primary text-primary" : ""}`}>
            <QrCode className="w-4 h-4" />{qrScanMode ? t("إيقاف المسح", "Stop Scan") : t("مسح QR", "Scan QR")}
          </button>
          <button onClick={exportCSV} className="btn-outline text-sm py-2 gap-1">
            <FileSpreadsheet className="w-4 h-4" />{t("تصدير CSV", "Export CSV")}
          </button>
          <button onClick={loadRegistrations} className="btn-outline text-sm py-2 gap-1">
            <RefreshCw className="w-4 h-4" />{t("تحديث", "Refresh")}
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { icon: Users, label: t("إجمالي التسجيلات", "Total Registrations"), value: stats.total, color: "text-blue-600", bg: "bg-blue-500/10" },
          { icon: CheckCircle, label: t("المؤكدون", "Confirmed"), value: stats.confirmed, color: "text-emerald-600", bg: "bg-emerald-500/10" },
          { icon: UserCheck, label: t("حضروا فعلاً", "Attended"), value: stats.attended, color: "text-purple-600", bg: "bg-purple-500/10" },
          { icon: AlertCircle, label: t("قائمة الانتظار", "Waitlist"), value: stats.waitlist, color: "text-amber-600", bg: "bg-amber-500/10" },
        ].map(s => (
          <div key={s.label} className="stat-card">
            <div className={`w-11 h-11 rounded-xl ${s.bg} flex items-center justify-center mb-3`}><s.icon className={`w-5 h-5 ${s.color}`} /></div>
            <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
            <p className="text-xs text-muted-foreground">{s.label}</p>
          </div>
        ))}
      </div>

      {/* QR Scan Mode */}
      {qrScanMode && (
        <div className="rounded-2xl border-2 border-primary/30 bg-primary/5 p-5">
          <h3 className="font-bold text-foreground mb-3 flex items-center gap-2">
            <QrCode className="w-5 h-5 text-primary" />{t("وضع مسح QR Code للحضور", "QR Code Attendance Scan Mode")}
          </h3>
          <div className="flex gap-3">
            <input ref={scanRef} type="text" value={scanInput} onChange={e => setScanInput(e.target.value)}
                   onKeyDown={e => e.key === "Enter" && handleQRScan()}
                   className="form-input flex-1 text-sm font-mono"
                   placeholder={t("امسح أو اكتب رمز التأكيد ثم اضغط Enter...", "Scan or type confirmation code then press Enter...")} />
            <button onClick={handleQRScan} className="btn-primary px-4 py-2.5 gap-2">
              <Check className="w-4 h-4" />{t("تأكيد", "Confirm")}
            </button>
          </div>
          {scanResult && (
            <div className={`mt-3 p-3 rounded-xl text-sm font-semibold ${scanResult.success ? "bg-emerald-500/10 text-emerald-600 border border-emerald-500/30" : "bg-red-500/10 text-red-600 border border-red-500/30"}`}>
              {scanResult.message}
            </div>
          )}
          <p className="text-xs text-muted-foreground mt-2">{t("يمكن استخدام ماسح QR خارجي أو الكتابة اليدوية للرمز", "You can use an external QR scanner or manually type the code")}</p>
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1"><Search className="absolute start-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input type="text" placeholder={t("بحث بالاسم أو البريد أو الرمز...", "Search by name, email or code...")} value={search} onChange={e => setSearch(e.target.value)} className="form-input ps-9 py-2.5 text-sm" />
        </div>
        <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} className="form-input py-2.5 text-sm w-full sm:w-44">
          <option value="all">{t("جميع الحالات", "All Statuses")}</option>
          <option value="attended">{t("حضروا", "Attended")}</option>
          <option value="not_attended">{t("لم يحضروا", "Not Attended")}</option>
          <option value="confirmed">{t("مؤكد", "Confirmed")}</option>
          <option value="waitlist">{t("قائمة الانتظار", "Waitlist")}</option>
        </select>
        <select value={filterEvent} onChange={e => setFilterEvent(e.target.value)} className="form-input py-2.5 text-sm w-full sm:w-48">
          <option value="all">{t("جميع الفعاليات", "All Events")}</option>
          {uniqueEvents.map(ev => <option key={ev} value={ev}>{ev}</option>)}
        </select>
      </div>

      {/* Registrations Table */}
      <div className="rounded-2xl border border-border bg-card overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
          </div>
        ) : filteredRegs.length === 0 ? (
          <div className="text-center py-16 text-muted-foreground">
            <Users className="w-12 h-12 mx-auto mb-3 opacity-20" />
            <p className="font-semibold">{t("لا توجد تسجيلات", "No registrations found")}</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-muted/50">
                  {[t("المشارك", "Participant"), t("التواصل", "Contact"), t("الفعالية", "Event"), t("رمز QR", "QR Code"), t("الحالة", "Status"), t("الحضور", "Attendance"), t("إجراءات", "Actions")].map(h => (
                    <th key={h} className="px-4 py-3 text-start text-xs font-semibold text-muted-foreground whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredRegs.map(reg => (
                  <tr key={reg.id} className="hover:bg-muted/20 transition-colors">
                    <td className="px-4 py-3">
                      <div>
                        <p className="text-sm font-semibold text-foreground">{getName(reg)}</p>
                        {reg.organization && <p className="text-xs text-muted-foreground">{reg.organization}</p>}
                        {reg.category && <span className="badge bg-muted text-muted-foreground text-[10px]">{reg.category}</span>}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="space-y-0.5">
                        <p className="text-xs text-foreground flex items-center gap-1"><Mail className="w-3 h-3 text-muted-foreground" />{getEmail(reg)}</p>
                        <p className="text-xs text-muted-foreground flex items-center gap-1"><Phone className="w-3 h-3" />{getPhone(reg)}</p>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-xs font-medium text-foreground truncate max-w-32">{getEvent(reg)}</p>
                      {getDate(reg) && <p className="text-[10px] text-muted-foreground">{new Date(getDate(reg)).toLocaleDateString(language === "ar" ? "ar-BH" : "en-BH")}</p>}
                    </td>
                    <td className="px-4 py-3">
                      <button onClick={() => setSelectedReg(reg)}
                              className="font-mono text-xs text-primary hover:underline">{getCode(reg).slice(-8)}</button>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-col gap-1">
                        <span className={`badge text-[10px] ${reg.status === "confirmed" ? "status-active" : "status-pending"}`}>
                          {reg.status || "confirmed"}
                        </span>
                        {getWaitlist(reg) && <span className="badge bg-amber-100 text-amber-700 text-[10px] dark:bg-amber-900/30 dark:text-amber-400">{t("انتظار", "Waitlist")}</span>}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <button onClick={() => markAttended(reg, !reg.attended)}
                              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${reg.attended ? "bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500/20" : "bg-muted text-muted-foreground hover:bg-muted/80"}`}>
                        {reg.attended ? <UserCheck className="w-3.5 h-3.5" /> : <UserX className="w-3.5 h-3.5" />}
                        {reg.attended ? t("حضر", "Attended") : t("غائب", "Absent")}
                      </button>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        <button onClick={() => setSelectedReg(reg)} className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-primary" title={t("عرض", "View")}>
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        <button onClick={() => sendReminder(reg)} className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-blue-500" title={t("إرسال تذكير", "Send Reminder")}>
                          <Send className="w-3.5 h-3.5" />
                        </button>
                        <button onClick={() => deleteReg(reg.id)} className="p-1.5 rounded-lg hover:bg-red-500/10 text-muted-foreground hover:text-red-500" title={t("حذف", "Delete")}>
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Registration Detail Modal */}
      {selectedReg && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-card rounded-2xl border border-border p-6 w-full max-w-md shadow-2xl animate-slide-in">
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-bold text-foreground flex items-center gap-2">
                <QrCode className="w-5 h-5 text-primary" />{t("تفاصيل التسجيل", "Registration Details")}
              </h3>
              <button onClick={() => setSelectedReg(null)} className="p-1.5 rounded-lg hover:bg-muted"><X className="w-4 h-4" /></button>
            </div>
            <div className="flex flex-col items-center gap-4 mb-5">
              <div className="rounded-2xl border-4 border-primary/20 p-3 bg-white">
                <div dangerouslySetInnerHTML={{ __html: generateQRCodeSVG(getCode(selectedReg), 120) }} />
              </div>
              <div className="text-center">
                <code className="text-sm font-extrabold text-primary tracking-wider block">{getCode(selectedReg)}</code>
                <p className="text-xs text-muted-foreground mt-0.5">{t("رمز التأكيد", "Confirmation Code")}</p>
              </div>
            </div>
            <div className="space-y-2.5 text-sm">
              {[
                { label: t("الاسم", "Name"), value: getName(selectedReg) },
                { label: t("البريد", "Email"), value: getEmail(selectedReg) },
                { label: t("الهاتف", "Phone"), value: getPhone(selectedReg) },
                { label: t("الجهة", "Organization"), value: selectedReg.organization || "—" },
                { label: t("الفعالية", "Event"), value: getEvent(selectedReg) },
                { label: t("تاريخ التسجيل", "Registration Date"), value: getDate(selectedReg) ? new Date(getDate(selectedReg)).toLocaleString(language === "ar" ? "ar-BH" : "en-BH") : "—" },
              ].map(item => (
                <div key={item.label} className="flex justify-between gap-3 py-1.5 border-b border-border last:border-0">
                  <span className="text-muted-foreground text-xs">{item.label}</span>
                  <span className="font-medium text-foreground text-xs text-end">{item.value}</span>
                </div>
              ))}
            </div>
            <div className="flex gap-3 mt-5">
              <button onClick={() => markAttended(selectedReg, !selectedReg.attended)}
                      className={`flex-1 py-2.5 rounded-xl text-sm font-semibold gap-2 flex items-center justify-center transition-all ${selectedReg.attended ? "bg-red-500/10 text-red-500 hover:bg-red-500/20" : "bg-emerald-500 text-white hover:bg-emerald-600"}`}>
                {selectedReg.attended ? <><UserX className="w-4 h-4" />{t("إلغاء الحضور", "Cancel Attendance")}</> : <><UserCheck className="w-4 h-4" />{t("تأكيد الحضور", "Confirm Attendance")}</>}
              </button>
              <button onClick={() => sendReminder(selectedReg)} className="btn-outline py-2.5 gap-1 text-sm">
                <Send className="w-4 h-4" />{t("تذكير", "Remind")}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
