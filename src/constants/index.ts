export const APP_NAME = "BRAINS";
export const APP_NAME_AR = "برينز";
export const APP_FULL_NAME_AR = "الجمعية البحرينية للباحثين والمخترعين";
export const APP_FULL_NAME_EN = "Bahrain Researchers And Inventors Society";

export const STORAGE_KEYS = {
  THEME: "brains_theme",
  LANGUAGE: "brains_lang",
  AUTH_USER: "brains_user",
  SETUP_COMPLETE: "brains_setup",
  USERS: "brains_users",
  NOTIFICATIONS: "brains_notifications",
  AUDIT_LOG: "brains_audit",
  MEMBERS_DATA: "brains_members_data",
  RESEARCHERS_DATA: "brains_researchers_data",
  INVENTORS_DATA: "brains_inventors_data",
  EVENTS_DATA: "brains_events_data",
  COURSES_DATA: "brains_courses_data",
  AWARDS_DATA: "brains_awards_data",
  COMMITTEES_DATA: "brains_committees_data",
  LIBRARY_DATA: "brains_library_data",
  DOCUMENTS_DATA: "brains_documents_data",
  WORKFLOWS_DATA: "brains_workflows_data",
  FINANCIAL_DATA: "brains_financial_data",
  PARTNERSHIPS_DATA: "brains_partnerships_data",
  NOTIFICATIONS_DATA: "brains_notifications_data",
} as const;

export const MEMBERSHIP_TYPES = {
  visitor: { ar: "زائر", en: "Visitor", color: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300" },
  student: { ar: "طالب", en: "Student", color: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400" },
  researcher: { ar: "باحث", en: "Researcher", color: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400" },
  inventor: { ar: "مخترع", en: "Inventor", color: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400" },
  academic: { ar: "أكاديمي", en: "Academic", color: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400" },
  institutional: { ar: "مؤسسي", en: "Institutional", color: "bg-teal-100 text-teal-700 dark:bg-teal-900/30 dark:text-teal-400" },
  honorary: { ar: "شرفي", en: "Honorary", color: "bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400" },
  supporting: { ar: "داعم", en: "Supporting", color: "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400" },
} as const;

export const USER_ROLES = {
  platform_owner: { ar: "مالك المنصة", en: "Platform Owner" },
  president: { ar: "رئيسة الجمعية", en: "President" },
  admin: { ar: "مدير النظام", en: "System Administrator" },
  researcher: { ar: "باحث", en: "Researcher" },
  inventor: { ar: "مخترع", en: "Inventor" },
  member: { ar: "عضو", en: "Member" },
  trainer: { ar: "مدرب", en: "Trainer" },
  judge: { ar: "محكم", en: "Judge" },
  committee_head: { ar: "رئيس لجنة", en: "Committee Head" },
  guest: { ar: "زائر", en: "Guest" },
} as const;

export const RESEARCH_STATUS = {
  draft: { ar: "مسودة", en: "Draft", color: "status-inactive" },
  submitted: { ar: "مقدم", en: "Submitted", color: "status-review" },
  under_review: { ar: "قيد المراجعة", en: "Under Review", color: "status-pending" },
  revision_required: { ar: "يحتاج تعديل", en: "Revision Required", color: "status-pending" },
  approved: { ar: "مقبول", en: "Approved", color: "status-active" },
  published: { ar: "منشور", en: "Published", color: "status-active" },
  rejected: { ar: "مرفوض", en: "Rejected", color: "status-inactive" },
} as const;

export const INVENTION_STAGES = {
  idea: { ar: "فكرة أولية", en: "Initial Idea", step: 1 },
  initial_review: { ar: "مراجعة أولية", en: "Initial Review", step: 2 },
  technical_evaluation: { ar: "تقييم فني", en: "Technical Evaluation", step: 3 },
  feasibility: { ar: "دراسة الجدوى", en: "Feasibility Study", step: 4 },
  prototype: { ar: "نموذج أولي", en: "Prototype", step: 5 },
  testing: { ar: "الاختبارات", en: "Testing", step: 6 },
  patent: { ar: "براءة الاختراع", en: "Patent", step: 7 },
  marketing: { ar: "التسويق", en: "Marketing", step: 8 },
  investment: { ar: "الاستثمار", en: "Investment", step: 9 },
  production: { ar: "الإنتاج", en: "Production", step: 10 },
} as const;

export const EVENT_TYPES = {
  conference: { ar: "مؤتمر علمي", en: "Conference" },
  seminar: { ar: "ندوة", en: "Seminar" },
  workshop: { ar: "ورشة عمل", en: "Workshop" },
  exhibition: { ar: "معرض", en: "Exhibition" },
  hackathon: { ar: "هاكاثون", en: "Hackathon" },
  competition: { ar: "مسابقة", en: "Competition" },
  meeting: { ar: "اجتماع", en: "Meeting" },
  forum: { ar: "منتدى", en: "Forum" },
} as const;

export const NAV_ITEMS = [
  { id: "dashboard", icon: "LayoutDashboard", ar: "لوحة التحكم", en: "Dashboard", path: "/dashboard" },
  { id: "members", icon: "Users", ar: "العضويات", en: "Memberships", path: "/members" },
  { id: "membership-card", icon: "CreditCard", ar: "بطاقة العضوية", en: "Membership Card", path: "/membership-card" },
  { id: "researchers", icon: "BookOpen", ar: "الباحثون", en: "Researchers", path: "/researchers" },
  { id: "inventors", icon: "Lightbulb", ar: "المخترعون", en: "Inventors", path: "/inventors" },
  { id: "events", icon: "Calendar", ar: "الفعاليات", en: "Events", path: "/events" },
  { id: "event-registrations", icon: "ClipboardList", ar: "تسجيلات الفعاليات", en: "Event Registrations", path: "/event-registrations" },
  { id: "courses", icon: "GraduationCap", ar: "الدورات", en: "Courses", path: "/courses" },
  { id: "courses-certificates", icon: "Award", ar: "شهادات الدورات", en: "Course Certificates", path: "/courses-certificates" },
  { id: "awards", icon: "Trophy", ar: "الجوائز", en: "Awards", path: "/awards" },
  { id: "committees", icon: "Users2", ar: "اللجان", en: "Committees", path: "/committees" },
  { id: "library", icon: "Library", ar: "المكتبة الرقمية", en: "Digital Library", path: "/library" },
  { id: "documents", icon: "FolderOpen", ar: "إدارة الوثائق", en: "Documents", path: "/documents" },
  { id: "workflow", icon: "GitBranch", ar: "سير العمل", en: "Workflow", path: "/workflow" },
  { id: "financial", icon: "DollarSign", ar: "النظام المالي", en: "Financial", path: "/financial" },
  { id: "partnerships", icon: "Handshake", ar: "الشراكات", en: "Partnerships", path: "/partnerships" },
  { id: "ai", icon: "Sparkles", ar: "مركز الذكاء الاصطناعي", en: "AI Center", path: "/ai" },
  { id: "reports", icon: "BarChart3", ar: "التقارير", en: "Reports", path: "/reports" },
  { id: "notifications", icon: "Bell", ar: "الإشعارات", en: "Notifications", path: "/notifications" },
  { id: "executive", icon: "Crown", ar: "لوحة الرئيسة التنفيذية", en: "Executive Dashboard", path: "/executive" },
  { id: "certificates", icon: "Award", ar: "الشهادات الرقمية", en: "Digital Certificates", path: "/certificates" },
  { id: "about-us", icon: "Building", ar: "من نحن", en: "About Us", path: "/about-us" },
  { id: "payments", icon: "CreditCard", ar: "نظام الدفع والفواتير", en: "Payment & Invoicing", path: "/payments" },
  { id: "platform-cms", icon: "Layers", ar: "إدارة المنصة CMS", en: "Platform CMS", path: "/platform-cms" },
  { id: "audit-log", icon: "Shield", ar: "سجل التدقيق", en: "Audit Log", path: "/audit-log" },
  { id: "search", icon: "Search", ar: "بحث متقدم", en: "Advanced Search", path: "/search" },
  { id: "users", icon: "Shield", ar: "إدارة المستخدمين", en: "User Management", path: "/users" },
  { id: "settings", icon: "Settings", ar: "الإعدادات", en: "Settings", path: "/settings" },
] as const;
