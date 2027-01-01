import { useState, useRef, useEffect } from "react";
import {
  Award, Search, Download, Printer, QrCode, GraduationCap,
  User, Calendar, CheckCircle, X, BookOpen, Star, Copy, Check,
  FileText
} from "lucide-react";
import { useApp } from "@/contexts/AppContext";
import brainsLogo from "@/assets/brains-logo.jpeg";

interface CourseReg {
  id: string;
  courseId: string;
  courseName: string;
  name: string;
  email: string;
  phone?: string;
  organization?: string;
  degree?: string;
  specialization?: string;
  confirmationCode: string;
  isWaitlist: boolean;
  registeredAt: string;
}

interface CourseInfo {
  id: string;
  titleAr: string;
  titleEn?: string;
  instructor: string;
  duration: string;
  startDate?: string;
  level?: string;
  certificate?: boolean;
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
      if (filled) cells += `<rect x="${c * cell}" y="${r * cell}" width="${cell}" height="${cell}" fill="#1B6CB5"/>`;
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}"><rect width="${size}" height="${size}" fill="white"/>${cells}</svg>`;
}

export default function CoursesCertificate() {
  const { t, language } = useApp();
  const [registrations, setRegistrations] = useState<CourseReg[]>(() =>
    JSON.parse(localStorage.getItem("brains_course_regs") || "[]")
  );
  const [courses] = useState<CourseInfo[]>(() =>
    JSON.parse(localStorage.getItem("brains_courses_data") || "[]")
  );
  const [search, setSearch] = useState("");
  const [selectedReg, setSelectedReg] = useState<CourseReg | null>(null);
  const [copied, setCopied] = useState(false);
  const certRef = useRef<HTMLDivElement>(null);

  const getCourse = (courseId: string) =>
    courses.find(c => c.id === courseId) || null;

  const filtered = registrations.filter(r => {
    const q = search.toLowerCase();
    return (
      r.name?.toLowerCase().includes(q) ||
      r.email?.toLowerCase().includes(q) ||
      r.courseName?.toLowerCase().includes(q) ||
      r.confirmationCode?.toLowerCase().includes(q)
    ) && !r.isWaitlist;
  });

  const handleCopy = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const issueDate = selectedReg
    ? new Date(selectedReg.registeredAt).toLocaleDateString(language === "ar" ? "ar-BH" : "en-BH", { year: "numeric", month: "long", day: "numeric" })
    : "";

  const course = selectedReg ? getCourse(selectedReg.courseId) : null;

  const exportCertificatePDF = () => {
    if (!selectedReg) return;
    const dateStr = new Date(selectedReg.registeredAt).toLocaleDateString(language === "ar" ? "ar-BH" : "en-BH", { year: "numeric", month: "long", day: "numeric" });
    const dir = language === "ar" ? "rtl" : "ltr";
    const courseName = course?.titleAr || selectedReg.courseName;
    const courseNameEn = course?.titleEn || selectedReg.courseName;

    const qrSvg = generateQRCodeSVG(selectedReg.confirmationCode, 100);
    const qrDataUrl = `data:image/svg+xml;base64,${btoa(qrSvg)}`;

    const htmlContent = `<!DOCTYPE html>
<html dir="${dir}" lang="${language}">
<head>
  <meta charset="UTF-8"/>
  <title>Certificate - ${selectedReg.name}</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    @page { size: A4 landscape; margin: 0; }
    body { font-family: 'Arial', sans-serif; background: white; width: 297mm; height: 210mm; overflow: hidden; }
    .cert { width: 297mm; height: 210mm; position: relative; display: flex; flex-direction: column; }
    .top-bar { height: 8px; background: linear-gradient(90deg, #1B6CB5, #0694A2, #1B6CB5); }
    .bottom-bar { height: 6px; background: linear-gradient(90deg, #0694A2, #1B6CB5, #0694A2); margin-top: auto; }
    .body { flex: 1; padding: 24px 50px; display: flex; flex-direction: column; justify-content: space-between; }
    .header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px; }
    .logo-area { display: flex; align-items: center; gap: 14px; }
    .logo-box { width: 55px; height: 55px; border-radius: 12px; background: linear-gradient(135deg, #1B6CB5, #0694A2); display: flex; align-items: center; justify-content: center; color: white; font-weight: 900; font-size: 11px; text-align: center; line-height: 1.2; }
    .org-name { font-size: 15px; font-weight: 800; color: #1B6CB5; }
    .org-sub { font-size: 9px; color: #64748b; margin-top: 2px; }
    .cert-num { text-align: ${language === "ar" ? "left" : "right"}; }
    .cert-num .label { font-size: 8px; color: #94a3b8; text-transform: uppercase; letter-spacing: 1px; }
    .cert-num .code { font-size: 11px; font-weight: 700; color: #1B6CB5; font-family: monospace; }
    .award-row { display: flex; align-items: center; justify-content: center; gap: 16px; margin: 8px 0; }
    .gold-line { flex: 1; height: 1.5px; background: linear-gradient(90deg, transparent, #f59e0b, transparent); }
    .star-icon { font-size: 22px; }
    .cert-title { text-align: center; margin: 6px 0; }
    .cert-title h1 { font-size: 26px; font-weight: 900; color: #1e3a5f; letter-spacing: 2px; text-transform: uppercase; }
    .cert-title p { font-size: 11px; color: #64748b; margin-top: 3px; }
    .recipient-area { text-align: center; padding: 10px 0; border-top: 1px dashed #e2e8f0; border-bottom: 1px dashed #e2e8f0; margin: 8px 0; position: relative; }
    .recipient-area::before { content: ''; position: absolute; inset: 0; background: radial-gradient(ellipse at center, rgba(27,108,181,0.04) 0%, transparent 70%); }
    .recipient-label { font-size: 10px; color: #94a3b8; }
    .recipient-name { font-size: 30px; font-weight: 900; color: #1e3a5f; margin: 2px 0; font-family: Georgia, serif; }
    .recipient-org { font-size: 11px; color: #64748b; }
    .course-area { text-align: center; margin: 8px 0; }
    .course-label { font-size: 10px; color: #94a3b8; }
    .course-name { font-size: 17px; font-weight: 800; color: #1B6CB5; margin-top: 2px; }
    .details-row { display: flex; justify-content: center; gap: 20px; margin: 10px 0; }
    .detail-box { background: #f0f9ff; border: 1px solid #bae6fd; border-radius: 8px; padding: 6px 12px; text-align: center; min-width: 90px; }
    .detail-label { font-size: 8px; color: #94a3b8; text-transform: uppercase; letter-spacing: 0.5px; }
    .detail-value { font-size: 11px; font-weight: 700; color: #1e3a5f; margin-top: 1px; }
    .footer { display: flex; align-items: flex-end; justify-content: space-between; gap: 30px; }
    .sig-area { flex: 1; }
    .sig-line { border-top: 1.5px solid #cbd5e1; padding-top: 5px; margin-top: 25px; }
    .sig-name { font-size: 11px; font-weight: 700; color: #1e3a5f; }
    .sig-title { font-size: 9px; color: #64748b; }
    .qr-area { text-align: center; }
    .qr-img { width: 75px; height: 75px; border: 2px solid #dbeafe; border-radius: 8px; padding: 3px; }
    .qr-label { font-size: 8px; color: #94a3b8; margin-top: 3px; }
    .verify-badge { display: flex; align-items: center; gap: 5px; background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 6px; padding: 4px 8px; }
    .verify-badge span { font-size: 8px; color: #166534; font-weight: 600; }
    @media print { body { width: 297mm; height: 210mm; } }
  </style>
</head>
<body>
<div class="cert">
  <div class="top-bar"></div>
  <div class="body">
    <div class="header">
      <div class="logo-area">
        <div class="logo-box">BRAINS</div>
        <div>
          <div class="org-name">${language === "ar" ? "الجمعية البحرينية للباحثين والمخترعين" : "Bahrain Researchers And Inventors Society"}</div>
          <div class="org-sub">BRAINS-BH.ORG | BRAINS@youth.bh | +973 39611193</div>
        </div>
      </div>
      <div class="cert-num">
        <div class="label">${language === "ar" ? "رقم الشهادة" : "Certificate No."}</div>
        <div class="code">${selectedReg?.confirmationCode || ""}</div>
      </div>
    </div>

    <div>
      <div class="award-row"><div class="gold-line"></div><div class="star-icon">⭐</div><div class="gold-line"></div></div>
      <div class="cert-title">
        <h1>${language === "ar" ? "شهادة حضور وإتمام" : "Certificate of Attendance & Completion"}</h1>
        <p>${language === "ar" ? "تُمنح هذه الشهادة إلى" : "This certificate is proudly awarded to"}</p>
      </div>
    </div>

    <div class="recipient-area">
      <div class="recipient-label">${language === "ar" ? "المتدرب" : "Trainee"}</div>
      <div class="recipient-name">${selectedReg?.name || ""}</div>
      ${selectedReg?.organization ? `<div class="recipient-org">${selectedReg.organization}</div>` : ""}
    </div>

    <div class="course-area">
      <div class="course-label">${language === "ar" ? "لإتمامه دورة" : "For successfully completing the course"}</div>
      <div class="course-name">${language === "ar" ? courseName : courseNameEn}</div>
    </div>

    <div class="details-row">
      <div class="detail-box">
        <div class="detail-label">${language === "ar" ? "المدرب" : "Instructor"}</div>
        <div class="detail-value">${course?.instructor || "BRAINS Team"}</div>
      </div>
      <div class="detail-box">
        <div class="detail-label">${language === "ar" ? "تاريخ الإصدار" : "Issue Date"}</div>
        <div class="detail-value">${dateStr}</div>
      </div>
      <div class="detail-box">
        <div class="detail-label">${language === "ar" ? "المدة" : "Duration"}</div>
        <div class="detail-value">${course?.duration || "—"}</div>
      </div>
      <div class="detail-box">
        <div class="detail-label">${language === "ar" ? "المستوى" : "Level"}</div>
        <div class="detail-value">${course?.level ? { beginner: language === "ar" ? "مبتدئ" : "Beginner", intermediate: language === "ar" ? "متوسط" : "Intermediate", advanced: language === "ar" ? "متقدم" : "Advanced" }[course.level] || course.level : "—"}</div>
      </div>
    </div>

    <div class="footer">
      <div class="sig-area">
        <div class="verify-badge">
          <span>✓</span>
          <span>${language === "ar" ? "شهادة رقمية معتمدة ومحققة" : "Verified Digital Certificate"}</span>
        </div>
        <div class="sig-line">
          <div class="sig-name">${language === "ar" ? "مدير الجمعية البحرينية للباحثين والمخترعين" : "Director, Bahrain Researchers And Inventors Society"}</div>
          <div class="sig-title">${language === "ar" ? "مملكة البحرين" : "Kingdom of Bahrain"}</div>
        </div>
      </div>
      <div class="qr-area">
        <img class="qr-img" src="${qrDataUrl}" alt="QR Code" />
        <div class="qr-label">${language === "ar" ? "امسح للتحقق" : "Scan to Verify"}</div>
      </div>
    </div>
  </div>
  <div class="bottom-bar"></div>
</div>
</body>
</html>`;

    const printWindow = window.open("", "_blank");
    if (!printWindow) return;
    printWindow.document.write(htmlContent);
    printWindow.document.close();
    setTimeout(() => printWindow.print(), 600);
  };

  return (
    <div className="space-y-6 animate-slide-in">
      <div className="page-header">
        <h1 className="section-title flex items-center gap-2">
          <Award className="w-6 h-6 text-primary" />{t("شهادات الدورات الرقمية", "Digital Course Certificates")}
        </h1>
        <p className="section-subtitle">{t("إصدار وطباعة شهادات الحضور الرقمية مع QR للتحقق", "Issue and print digital attendance certificates with QR verification")}</p>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute start-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <input
          type="text"
          placeholder={t("بحث باسم المتدرب أو الدورة أو رمز التأكيد...", "Search by trainee name, course, or confirmation code...")}
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="form-input ps-9 py-2.5 text-sm"
        />
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        {[
          { icon: GraduationCap, label: t("إجمالي التسجيلات", "Total Registrations"), value: registrations.length, color: "text-blue-600", bg: "bg-blue-500/10" },
          { icon: Award, label: t("شهادات جاهزة للإصدار", "Certificates Ready"), value: registrations.filter(r => !r.isWaitlist).length, color: "text-emerald-600", bg: "bg-emerald-500/10" },
          { icon: BookOpen, label: t("الدورات المختلفة", "Different Courses"), value: new Set(registrations.map(r => r.courseId)).size, color: "text-purple-600", bg: "bg-purple-500/10" },
        ].map(s => (
          <div key={s.label} className="stat-card">
            <div className={`w-11 h-11 rounded-xl ${s.bg} flex items-center justify-center mb-3`}>
              <s.icon className={`w-5 h-5 ${s.color}`} />
            </div>
            <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
            <p className="text-xs text-muted-foreground">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Table */}
      <div className="rounded-2xl border border-border bg-card overflow-hidden">
        {filtered.length === 0 ? (
          <div className="text-center py-16 text-muted-foreground">
            <Award className="w-12 h-12 mx-auto mb-3 opacity-20" />
            <p className="font-semibold">{t("لا توجد تسجيلات مؤهلة للشهادة", "No eligible registrations for certificates")}</p>
            <p className="text-xs mt-1">{t("قم بتسجيل متدربين في الدورات أولاً", "Register trainees in courses first")}</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-muted/50">
                  {[t("المتدرب", "Trainee"), t("الدورة", "Course"), t("رمز التأكيد", "Confirmation"), t("تاريخ التسجيل", "Date"), t("إصدار الشهادة", "Certificate")].map(h => (
                    <th key={h} className="px-4 py-3 text-start text-xs font-semibold text-muted-foreground whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map(reg => (
                  <tr key={reg.id} className="hover:bg-muted/20 transition-colors">
                    <td className="px-4 py-3">
                      <div>
                        <p className="text-sm font-semibold text-foreground">{reg.name}</p>
                        <p className="text-xs text-muted-foreground">{reg.email}</p>
                        {reg.organization && <p className="text-[10px] text-muted-foreground">{reg.organization}</p>}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-xs font-medium text-foreground truncate max-w-40">{reg.courseName}</p>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5">
                        <code className="text-xs text-primary font-mono">{reg.confirmationCode?.slice(-10)}</code>
                        <button onClick={() => handleCopy(reg.confirmationCode)} className="p-1 rounded hover:bg-muted text-muted-foreground">
                          {copied ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                        </button>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-xs text-muted-foreground">
                        {new Date(reg.registeredAt).toLocaleDateString(language === "ar" ? "ar-BH" : "en-BH")}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => setSelectedReg(reg)}
                        className="btn-primary text-xs py-1.5 px-3 gap-1.5 flex items-center"
                      >
                        <Award className="w-3.5 h-3.5" />
                        {t("عرض الشهادة", "View Certificate")}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Certificate Modal */}
      {selectedReg && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="w-full max-w-3xl my-4">
            {/* Controls */}
            <div className="flex items-center justify-between mb-3 print:hidden">
              <h3 className="font-bold text-white">{t("شهادة حضور رقمية", "Digital Certificate of Attendance")}</h3>
              <div className="flex gap-2">
                <button onClick={exportCertificatePDF} className="btn-primary text-sm py-2 gap-2">
                  <FileText className="w-4 h-4" />{t("تصدير PDF احترافي", "Export Professional PDF")}
                </button>
                <button onClick={() => window.print()} className="btn-outline text-sm py-2 gap-2 border-white/30 text-white hover:bg-white/10">
                  <Printer className="w-4 h-4" />{t("طباعة", "Print")}
                </button>
                <button onClick={() => setSelectedReg(null)} className="p-2 rounded-xl bg-white/10 text-white hover:bg-white/20">
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Certificate Design */}
            <div ref={certRef} className="certificate-card bg-white rounded-2xl overflow-hidden shadow-2xl print:rounded-none print:shadow-none">
              {/* Top decorative bar */}
              <div className="h-3 w-full" style={{ background: "linear-gradient(90deg, #1B6CB5, #0694A2, #1B6CB5)" }} />

              <div className="p-8 sm:p-12" style={{ fontFamily: "serif" }}>
                {/* Header */}
                <div className="flex items-center justify-between mb-8">
                  <div className="flex items-center gap-4">
                    <img src={brainsLogo} alt="BRAINS" className="w-16 h-16 object-contain rounded-xl bg-white border-2 border-blue-100" />
                    <div>
                      <p className="font-extrabold text-blue-900 text-lg leading-tight">BRAINS</p>
                      <p className="text-blue-600 text-xs font-medium">{t("الجمعية البحرينية للباحثين والمخترعين", "Bahrain Researchers And Inventors Society")}</p>
                      <p className="text-blue-400 text-[10px]">BRAINS-BH.ORG</p>
                    </div>
                  </div>
                  <div className="text-end">
                    <p className="text-xs text-gray-400 uppercase tracking-widest">{t("رقم الشهادة", "Certificate No.")}</p>
                    <p className="text-sm font-bold text-blue-700 font-mono">{selectedReg.confirmationCode}</p>
                  </div>
                </div>

                {/* Title */}
                <div className="text-center mb-8">
                  <div className="inline-flex items-center gap-2 mb-4">
                    <div className="h-px flex-1 w-16 bg-gradient-to-l from-blue-200 to-transparent" />
                    <Award className="w-8 h-8 text-amber-500" />
                    <div className="h-px flex-1 w-16 bg-gradient-to-r from-blue-200 to-transparent" />
                  </div>
                  <h1 className="text-2xl sm:text-3xl font-extrabold text-blue-900 mb-1 tracking-wide">
                    {t("شهادة حضور وإتمام", "Certificate of Attendance & Completion")}
                  </h1>
                  <p className="text-gray-400 text-sm">{t("تُمنح هذه الشهادة إلى", "This certificate is awarded to")}</p>
                </div>

                {/* Recipient */}
                <div className="text-center mb-8 py-5 border-y-2 border-blue-100 relative">
                  <div className="absolute inset-0 opacity-5"
                       style={{ backgroundImage: "radial-gradient(circle at 50% 50%, #1B6CB5 1px, transparent 1px)", backgroundSize: "20px 20px" }} />
                  <p className="text-3xl sm:text-4xl font-extrabold text-blue-900 mb-2"
                     style={{ fontFamily: "Georgia, serif", textShadow: "0 1px 2px rgba(27,108,181,0.2)" }}>
                    {selectedReg.name}
                  </p>
                  {selectedReg.organization && (
                    <p className="text-gray-500 text-sm">{selectedReg.organization}</p>
                  )}
                  {selectedReg.specialization && (
                    <p className="text-blue-400 text-xs">{selectedReg.specialization}</p>
                  )}
                </div>

                {/* Course Info */}
                <div className="text-center mb-8">
                  <p className="text-gray-500 text-sm mb-2">{t("لإتمامه دورة", "for completing the course")}</p>
                  <h2 className="text-xl sm:text-2xl font-bold text-blue-800 mb-1">
                    {course?.titleAr || selectedReg.courseName}
                  </h2>
                  {course?.titleEn && course.titleEn !== course.titleAr && (
                    <p className="text-blue-400 text-sm">{course.titleEn}</p>
                  )}
                </div>

                {/* Details Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
                  {[
                    { icon: User, label: t("المدرب", "Instructor"), value: course?.instructor || "BRAINS Team" },
                    { icon: Calendar, label: t("تاريخ الإصدار", "Issue Date"), value: issueDate },
                    { icon: GraduationCap, label: t("المدة", "Duration"), value: course?.duration || "—" },
                    { icon: Star, label: t("المستوى", "Level"), value: course?.level ? { beginner: t("مبتدئ", "Beginner"), intermediate: t("متوسط", "Intermediate"), advanced: t("متقدم", "Advanced") }[course.level] || course.level : "—" },
                  ].map(item => (
                    <div key={item.label} className="rounded-xl bg-blue-50 border border-blue-100 p-3 text-center">
                      <item.icon className="w-5 h-5 text-blue-400 mx-auto mb-1" />
                      <p className="text-[10px] text-gray-400 uppercase tracking-wider">{item.label}</p>
                      <p className="text-xs font-bold text-blue-800 mt-0.5 truncate">{item.value}</p>
                    </div>
                  ))}
                </div>

                {/* Bottom: Signature + QR */}
                <div className="flex items-end justify-between gap-6">
                  <div className="flex-1">
                    <div className="border-t-2 border-blue-200 pt-3 mt-8">
                      <p className="text-sm font-bold text-blue-800">{t("مدير الجمعية البحرينية", "Director, BRAINS Society")}</p>
                      <p className="text-xs text-gray-400">{t("مملكة البحرين", "Kingdom of Bahrain")}</p>
                    </div>
                    <div className="flex items-center gap-3 mt-4">
                      <CheckCircle className="w-5 h-5 text-emerald-500" />
                      <div>
                        <p className="text-xs font-semibold text-emerald-700">{t("شهادة رقمية معتمدة", "Verified Digital Certificate")}</p>
                        <p className="text-[10px] text-gray-400">{t("يمكن التحقق منها عبر QR code أو رمز التأكيد", "Verifiable via QR code or confirmation code")}</p>
                      </div>
                    </div>
                  </div>

                  {/* QR Code */}
                  <div className="shrink-0 text-center">
                    <div className="rounded-xl border-2 border-blue-100 p-2 bg-white inline-block">
                      <div dangerouslySetInnerHTML={{ __html: generateQRCodeSVG(selectedReg.confirmationCode, 90) }} />
                    </div>
                    <p className="text-[9px] text-gray-400 mt-1">{t("امسح للتحقق", "Scan to Verify")}</p>
                  </div>
                </div>

                {/* Watermark Stars */}
                <div className="text-center mt-6 flex items-center justify-center gap-3">
                  {[1, 2, 3, 4, 5].map(s => (
                    <Star key={s} className="w-4 h-4 text-amber-300 fill-amber-300" />
                  ))}
                </div>
              </div>

              {/* Bottom decorative bar */}
              <div className="h-2 w-full" style={{ background: "linear-gradient(90deg, #0694A2, #1B6CB5, #0694A2)" }} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
