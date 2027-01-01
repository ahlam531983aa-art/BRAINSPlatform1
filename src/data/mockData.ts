import type {
  Researcher, Inventor, Invention, ResearchProject,
  Event, Course, Award, Committee, LibraryItem,
  DashboardStats, Notification
} from "@/types";

export const MOCK_STATS: DashboardStats = {
  totalMembers: 1284,
  activeResearchers: 342,
  activeInventors: 187,
  totalResearches: 456,
  totalInventions: 234,
  totalPatents: 89,
  upcomingEvents: 12,
  activeCourses: 28,
  openAwards: 5,
  activeCommittees: 9,
  libraryItems: 2847,
  aiUsageCount: 18943,
  monthlyGrowth: 8.4,
  pendingApplications: 47,
};

export const MOCK_RESEARCHERS: Researcher[] = [
  {
    id: "r1", userId: "u1",
    name: "د. أحمد محمد الشيخ", nameEn: "Dr. Ahmed M. Al-Sheikh",
    title: "أستاذ مشارك", institution: "جامعة البحرين",
    specialization: "الهندسة الكيميائية",
    researchFields: ["الطاقة المتجددة", "الكيمياء الخضراء"],
    publications: 45, citations: 892, projects: 8,
    orcid: "0000-0001-2345-6789",
    googleScholar: "scholar.google.com",
    status: "active", joinedAt: "2022-03-15",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=80&h=80&fit=crop&crop=face",
  },
  {
    id: "r2", userId: "u2",
    name: "د. فاطمة علي النعيمي", nameEn: "Dr. Fatima A. Al-Naimi",
    title: "أستاذة", institution: "كلية العلوم الصحية",
    specialization: "علم الأحياء الجزيئي",
    researchFields: ["علم الجينوم", "علم الأوبئة"],
    publications: 67, citations: 1234, projects: 12,
    status: "active", joinedAt: "2021-09-20",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=80&h=80&fit=crop&crop=face",
  },
  {
    id: "r3", userId: "u3",
    name: "د. محمد يوسف الخاجة", nameEn: "Dr. Mohammed Y. Al-Khajah",
    title: "باحث رئيسي", institution: "مركز البحوث الوطني",
    specialization: "الذكاء الاصطناعي",
    researchFields: ["تعلم الآلة", "معالجة اللغات الطبيعية"],
    publications: 38, citations: 654, projects: 6,
    status: "active", joinedAt: "2023-01-10",
    avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=80&h=80&fit=crop&crop=face",
  },
  {
    id: "r4", userId: "u4",
    name: "د. نورة سعد الزياني", nameEn: "Dr. Noura S. Al-Ziani",
    title: "مساعد أستاذ", institution: "جامعة الخليج العربي",
    specialization: "العلوم البيئية",
    researchFields: ["تغير المناخ", "إدارة المياه"],
    publications: 22, citations: 312, projects: 4,
    status: "active", joinedAt: "2022-11-05",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=80&h=80&fit=crop&crop=face",
  },
];

export const MOCK_INVENTORS: Inventor[] = [
  {
    id: "i1", userId: "u5",
    name: "م. خالد عبدالله المطيري", nameEn: "Eng. Khalid A. Al-Mutairi",
    specialization: "الهندسة الكهربائية",
    inventions: 7, patents: 3, fundedProjects: 2,
    stage: "patent", status: "active", joinedAt: "2021-06-01",
    avatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=80&h=80&fit=crop&crop=face",
  },
  {
    id: "i2", userId: "u6",
    name: "م. سارة إبراهيم البلوشي", nameEn: "Eng. Sara I. Al-Balushi",
    specialization: "الهندسة الميكانيكية",
    inventions: 4, patents: 1, fundedProjects: 1,
    stage: "prototype", status: "active", joinedAt: "2022-04-15",
    avatar: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=80&h=80&fit=crop&crop=face",
  },
  {
    id: "i3", userId: "u7",
    name: "م. عمر ناصر الدوسري", nameEn: "Eng. Omar N. Al-Dosari",
    specialization: "تكنولوجيا المعلومات",
    inventions: 12, patents: 5, fundedProjects: 4,
    stage: "marketing", status: "active", joinedAt: "2020-09-10",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=80&h=80&fit=crop&crop=face",
  },
];

export const MOCK_INVENTIONS: Invention[] = [
  {
    id: "inv1", title: "نظام ذكي لإدارة الطاقة الشمسية",
    titleEn: "Smart Solar Energy Management System",
    inventorId: "i1", inventorName: "م. خالد عبدالله المطيري",
    field: "الطاقة المتجددة",
    description: "نظام متكامل يستخدم الذكاء الاصطناعي لتحسين كفاءة الألواح الشمسية",
    stage: "patent", submittedAt: "2023-08-15", updatedAt: "2024-01-10",
    status: "active", hasPatent: true, patentNumber: "BH-2024-001",
  },
  {
    id: "inv2", title: "جهاز تحلية مياه نانوي محمول",
    titleEn: "Portable Nano Water Desalination Device",
    inventorId: "i2", inventorName: "م. سارة إبراهيم البلوشي",
    field: "تقنيات المياه",
    description: "جهاز صغير الحجم يستخدم تقنية النانو لتحلية مياه البحر",
    stage: "testing", submittedAt: "2023-11-20", updatedAt: "2024-02-05",
    status: "active", hasPatent: false,
  },
  {
    id: "inv3", title: "منصة ذكاء اصطناعي للتشخيص الطبي",
    titleEn: "AI Platform for Medical Diagnosis",
    inventorId: "i3", inventorName: "م. عمر ناصر الدوسري",
    field: "التكنولوجيا الطبية",
    description: "منصة تستخدم تعلم الآلة لتشخيص الأمراض من صور الأشعة",
    stage: "marketing", submittedAt: "2022-05-10", updatedAt: "2024-01-25",
    status: "active", hasPatent: true, patentNumber: "BH-2023-045",
  },
];

export const MOCK_PROJECTS: ResearchProject[] = [
  {
    id: "p1", title: "تطوير خلايا طاقة شمسية من السيليكون الرقيق",
    titleEn: "Developing Thin-Film Silicon Solar Cells",
    leadResearcher: "د. أحمد محمد الشيخ",
    field: "الطاقة المتجددة",
    status: "under_review", team: 5,
    startDate: "2024-01-01", endDate: "2025-12-31",
    progress: 35, budget: 50000,
  },
  {
    id: "p2", title: "دراسة الجينوم البشري للسكان البحرينيين",
    titleEn: "Genomic Study of Bahraini Population",
    leadResearcher: "د. فاطمة علي النعيمي",
    field: "علم الأحياء الجزيئي",
    status: "approved", team: 8,
    startDate: "2023-06-01", endDate: "2025-05-31",
    progress: 62, budget: 120000,
  },
  {
    id: "p3", title: "نظام ذكاء اصطناعي لتعلم اللغة العربية",
    titleEn: "AI System for Arabic Language Learning",
    leadResearcher: "د. محمد يوسف الخاجة",
    field: "الذكاء الاصطناعي",
    status: "published", team: 4,
    startDate: "2023-01-15", endDate: "2024-01-15",
    progress: 100, budget: 35000,
  },
];

export const MOCK_EVENTS: Event[] = [
  {
    id: "e1",
    titleAr: "بوتكامب البحث العلمي بالذكاء الاصطناعي 2026",
    titleEn: "AI Research Bootcamp 2026",
    type: "workshop", status: "upcoming",
    date: "2026-07-19", endDate: "2026-07-23",
    time: "4:00 PM - 7:00 PM",
    location: "مدينة شباب السخير",
    capacity: 120, registered: 87, fee: 0,
    description: "تعلم استخدام أدوات الذكاء الاصطناعي في رحلة البحث العلمي الكاملة",
    tags: ["ذكاء اصطناعي", "بحث علمي"],
  },
];

export const MOCK_COURSES: Course[] = [
  {
    id: "c1",
    titleAr: "مقدمة في تعلم الآلة للباحثين",
    titleEn: "Introduction to Machine Learning for Researchers",
    type: "online", instructor: "د. محمد يوسف الخاجة",
    duration: "8 أسابيع", lessons: 32, enrolled: 156, capacity: 200,
    fee: 150, level: "intermediate", status: "active",
    startDate: "2025-07-01", category: "الذكاء الاصطناعي",
    rating: 4.8, completionRate: 72,
    imageUrl: "https://images.unsplash.com/photo-1620712943543-bcc4688e7485?w=400&h=250&fit=crop",
  },
  {
    id: "c2",
    titleAr: "منهجية الكتابة الأكاديمية",
    titleEn: "Academic Writing Methodology",
    type: "hybrid", instructor: "د. فاطمة علي النعيمي",
    duration: "4 أسابيع", lessons: 16, enrolled: 89, capacity: 100,
    fee: 0, level: "beginner", status: "active",
    startDate: "2025-06-15", category: "البحث العلمي",
    rating: 4.6, completionRate: 85,
    imageUrl: "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=400&h=250&fit=crop",
  },
  {
    id: "c3",
    titleAr: "إدارة الملكية الفكرية وبراءات الاختراع",
    titleEn: "Intellectual Property & Patent Management",
    type: "offline", instructor: "أ. أحمد الكويتي",
    duration: "2 أسابيع", lessons: 10, enrolled: 35, capacity: 40,
    fee: 200, level: "advanced", status: "upcoming",
    startDate: "2025-08-01", category: "الابتكار",
    rating: 0, completionRate: 0,
    imageUrl: "https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=400&h=250&fit=crop",
  },
  {
    id: "c4",
    titleAr: "تحليل البيانات باستخدام Python",
    titleEn: "Data Analysis with Python",
    type: "online", instructor: "م. سارة القحطاني",
    duration: "6 أسابيع", lessons: 24, enrolled: 210, capacity: 250,
    fee: 100, level: "intermediate", status: "active",
    startDate: "2025-05-01", category: "البيانات",
    rating: 4.9, completionRate: 68,
    imageUrl: "https://images.unsplash.com/photo-1518186285589-2f7649de83e0?w=400&h=250&fit=crop",
  },
];

export const MOCK_AWARDS: Award[] = [
  {
    id: "a1",
    nameAr: "جائزة أفضل بحث علمي",
    nameEn: "Best Scientific Research Award",
    category: "البحث العلمي",
    cycle: "2025",








    status: "open",
    applications: 23,
    deadline: "2025-08-31",
    prize: "5,000 دينار بحريني",
    description: "جائزة سنوية لتكريم أفضل بحث علمي في مختلف المجالات",
  },
  {
    id: "a2",
    nameAr: "جائزة الابتكار التكنولوجي",
    nameEn: "Technology Innovation Award",
    category: "الابتكار",
    cycle: "2025",
    status: "open",
    applications: 18,
    deadline: "2025-09-15",
    prize: "7,500 دينار بحريني",
    description: "جائزة للابتكارات التكنولوجية ذات الأثر المجتمعي",
  },
  {
    id: "a3",










    nameAr: "جائزة الباحث الشاب",
    nameEn: "Young Researcher Award",
    category: "الباحثون",
    cycle: "2025",
    status: "judging",
    applications: 41,
    deadline: "2025-06-30",
    prize: "3,000 دينار بحريني",
    description: "جائزة لتشجيع الباحثين الشباب دون سن الـ35",
  },
  {
    id: "a4",
    nameAr: "جائزة أفضل اختراع",
    nameEn: "Best Invention Award",
    category: "الاختراع",
    cycle: "2024",
    status: "announced",
    applications: 55,
    deadline: "2024-12-31",
    prize: "10,000 دينار بحريني",










    description: "أعلى جوائز الجمعية للاختراعات المتميزة",
  },
];

export const MOCK_COMMITTEES: Committee[] = [
  {
    id: "com1",
    nameAr: "اللجنة العلمية",
    nameEn: "Scientific Committee",
    type: "علمية",








    head: "د. أحمد محمد الشيخ",
    members: 9,
    status: "active",
    formedAt: "2023-01-01",
    mandate: "الإشراف على الأبحاث وضمان الجودة العلمية",
    meetingsCount: 24,
    decisionsCount: 87,
  },
  {
    id: "com2",










    nameAr: "لجنة الابتكار",
    nameEn: "Innovation Committee",
    type: "تقنية",
    head: "م. خالد عبدالله المطيري",
    members: 7,
    status: "active",
    formedAt: "2023-01-01",
    mandate: "تقييم الابتكارات وتطوير الاختراعات",
    meetingsCount: 18,
    decisionsCount: 64,
  },
  {
    id: "com3",
    nameAr: "لجنة العضويات",
    nameEn: "Membership Committee",
    type: "إدارية",
    head: "أ. هند الفاروق",
    members: 5,
    status: "active",
    formedAt: "2023-01-01",










    mandate: "مراجعة طلبات العضوية واعتمادها",
    meetingsCount: 30,
    decisionsCount: 234,
  },
  {
    id: "com4",
    nameAr: "اللجنة المالية",
    nameEn: "Finance Committee",
    type: "مالية",
    head: "أ. محمد الجفيري",










    members: 4,
    status: "active",
    formedAt: "2023-01-01",
    mandate: "الإشراف المالي وإعداد الميزانيات",
    meetingsCount: 12,
    decisionsCount: 45,
  },
];

export const MOCK_LIBRARY: LibraryItem[] = [








  {
    id: "l1",
    titleAr: "أسس البحث العلمي في العلوم التطبيقية",
    titleEn: "Foundations of Scientific Research in Applied Sciences",
    type: "book", author: "د. فاطمة علي النعيمي",
    year: "2023", language: "ar",
    downloads: 1245, views: 3892, field: "البحث العلمي",
    access: "members", fileSize: "4.2 MB",
    thumbnail: "https://images.unsplash.com/photo-1532012197267-da84d127e765?w=100&h=140&fit=crop",
  },
  {
    id: "l2",
    titleAr: "الذكاء الاصطناعي في خدمة البحث العلمي",
    titleEn: "Artificial Intelligence in Scientific Research",
    type: "research", author: "د. محمد يوسف الخاجة",
    year: "2024", language: "ar",
    downloads: 892, views: 2341, field: "الذكاء الاصطناعي",
    access: "public", fileSize: "2.1 MB",
    thumbnail: "https://images.unsplash.com/photo-1677442136019-21780ecad995?w=100&h=140&fit=crop",
  },
  {
    id: "l3",
    titleAr: "مجلة البحرين للعلوم والتكنولوجيا - العدد 15",
    titleEn: "Bahrain Journal of Science and Technology - Issue 15",
    type: "journal", author: "تحرير: هيئة التحرير",
    year: "2024", language: "ar",
    downloads: 567, views: 1876, field: "متعدد التخصصات",
    access: "members", fileSize: "8.7 MB",
    thumbnail: "https://images.unsplash.com/photo-1461360228754-6e81c478b882?w=100&h=140&fit=crop",
  },
];

export const MOCK_NOTIFICATIONS: Notification[] = [
  {
    id: "n1",
    titleAr: "طلب عضوية جديد",
    titleEn: "New Membership Application",
    messageAr: "تقدم 3 أعضاء جدد بطلبات عضوية تحتاج مراجعة",
    messageEn: "3 new members submitted applications that need review",
    type: "info", isRead: false, createdAt: "2025-06-29T10:30:00",
    link: "/members",
  },
  {
    id: "n2",
    titleAr: "فعالية قادمة",
    titleEn: "Upcoming Event",
    messageAr: "مؤتمر البحرين الدولي للابتكار 2025 بعد 78 يوم",
    messageEn: "Bahrain International Innovation Conference 2025 in 78 days",
    type: "success", isRead: false, createdAt: "2025-06-28T14:00:00",
    link: "/events",
  },
  {
    id: "n3",
    titleAr: "تقرير الأداء الشهري",
    titleEn: "Monthly Performance Report",
    messageAr: "تقرير شهر يونيو 2025 جاهز للمراجعة",
    messageEn: "June 2025 performance report is ready for review",
    type: "info", isRead: true, createdAt: "2025-06-27T09:00:00",
    link: "/reports",
  },
  {
    id: "n4",
    titleAr: "تجديد عضوية مطلوب",
    titleEn: "Membership Renewal Required",
    messageAr: "12 عضوًا ستنتهي عضويتهم خلال 30 يومًا",
    messageEn: "12 members have memberships expiring in 30 days",
    type: "warning", isRead: false, createdAt: "2025-06-26T11:15:00",
    link: "/members",
  },
];

export const MONTHLY_DATA = [
  { month: "يناير", members: 45, researchers: 12, events: 3, revenue: 8200 },
  { month: "فبراير", members: 52, researchers: 8, events: 2, revenue: 7400 },
  { month: "مارس", members: 78, researchers: 18, events: 5, revenue: 12300 },
  { month: "أبريل", members: 61, researchers: 14, events: 4, revenue: 9800 },
  { month: "مايو", members: 89, researchers: 22, events: 6, revenue: 15600 },
  { month: "يونيو", members: 94, researchers: 19, events: 4, revenue: 13200 },
];
