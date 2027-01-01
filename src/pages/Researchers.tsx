import { useState, useRef } from "react";
import {
  Search, Plus, BookOpen, FlaskConical, Edit, Trash2, X, Check,
  Upload, Star, FileText, Users, Award, ChevronRight, ChevronLeft,
  BarChart2, Send, AlertCircle, CheckCircle, XCircle, Clock, Eye, Download
} from "lucide-react";
import { useApp } from "@/contexts/AppContext";
import { MOCK_RESEARCHERS, MOCK_PROJECTS } from "@/data/mockData";
import { RESEARCH_STATUS, STORAGE_KEYS } from "@/constants";

interface ResearchPaper {
  id: string;
  titleAr: string;
  titleEn: string;
  authors: string[];
  abstract: string;
  status: keyof typeof RESEARCH_STATUS;
  field: string;
  keywords: string[];
  journal?: string;
  doi?: string;
  publishedDate?: string;
  submittedDate: string;
  researcherId: string;
  fileUrl?: string;
  reviewScore?: number;
  reviewNotes?: string;
  assignedJudges?: string[];
  judgeScores?: { judge: string; score: number; notes: string; criteria: Record<string, number> }[];
  finalDecision?: "accepted" | "revision" | "rejected";
  decisionDate?: string;
}

interface ResearchProject {
  id: string;
  title: string;
  titleEn: string;
  leadResearcher: string;
  team: number;
  field: string;
  status: string;
  progress: number;
  startDate: string;
  budget?: number;
  description?: string;
}

// Review Criteria with weights
const REVIEW_CRITERIA = [
  { key: "originality", arLabel: "الأصالة والابتكار", enLabel: "Originality & Innovation", weight: 25 },
  { key: "methodology", arLabel: "المنهجية العلمية", enLabel: "Scientific Methodology", weight: 25 },
  { key: "impact", arLabel: "الأثر العلمي", enLabel: "Scientific Impact", weight: 20 },
  { key: "writing", arLabel: "جودة الكتابة", enLabel: "Writing Quality", weight: 15 },
  { key: "references", arLabel: "دقة المراجع", enLabel: "Reference Accuracy", weight: 15 },
];

const JUDGES = [
  "أ.د. سلمى الزياني", "د. خالد الكواري", "أ.د. نورة الغامدي",
  "د. عمر القحطاني", "أ.د. فيصل البلوشي", "د. مريم العوضي",
];

function getResearchPapers(): ResearchPaper[] {
  const stored = localStorage.getItem(STORAGE_KEYS.RESEARCHERS_DATA + "_papers");
  if (stored) return JSON.parse(stored);
  const defaults: ResearchPaper[] = [
    { id: "r1", titleAr: "دور الذكاء الاصطناعي في تطوير الصناعات البحرينية", titleEn: "Role of AI in Developing Bahraini Industries", authors: ["د. أحمد الشيخ", "د. فاطمة النعيمي"], abstract: "يستعرض هذا البحث تأثير تقنيات الذكاء الاصطناعي على الصناعات المحلية في مملكة البحرين", status: "published", field: "ذكاء اصطناعي", keywords: ["AI", "صناعة", "بحرين"], journal: "مجلة الابتكار الخليجي", doi: "10.1234/gaij.2024.001", publishedDate: "2024-03-01", submittedDate: "2023-12-01", researcherId: "res1", reviewScore: 92, finalDecision: "accepted" },
    { id: "r2", titleAr: "تطبيقات نانوتكنولوجيا في الطب الحديث", titleEn: "Nanotechnology Applications in Modern Medicine", authors: ["م. خالد المطيري"], abstract: "بحث يتناول الاستخدامات الطبية المتقدمة لتقنيات النانو في علاج الأورام", status: "under_review", field: "طب ونانو", keywords: ["نانو", "طب", "أورام"], submittedDate: "2024-05-01", researcherId: "res3", assignedJudges: ["د. خالد الكواري", "أ.د. نورة الغامدي"] },
    { id: "r3", titleAr: "أنظمة الطاقة المتجددة في منطقة الخليج", titleEn: "Renewable Energy Systems in the Gulf Region", authors: ["د. سارة البلوشي", "م. أحمد الحمدي"], abstract: "دراسة شاملة حول إمكانيات الطاقة الشمسية وطاقة الرياح في دول الخليج", status: "approved", field: "طاقة", keywords: ["طاقة شمسية", "خليج", "استدامة"], journal: "مجلة الطاقة العربية", submittedDate: "2024-02-01", researcherId: "res5", reviewScore: 87, finalDecision: "accepted" },
    { id: "r4", titleAr: "أمن المعلومات في البنية التحتية الرقمية", titleEn: "Information Security in Digital Infrastructure", authors: ["د. محمد الجفيري"], abstract: "تحليل التهديدات الأمنية وأساليب الحماية في المنظومة الرقمية للبحرين", status: "submitted", field: "أمن معلومات", keywords: ["سايبر", "أمن", "بحرين"], submittedDate: "2024-06-01", researcherId: "res2" },
    { id: "r5", titleAr: "التعلم الآلي في تشخيص الأمراض النادرة", titleEn: "Machine Learning in Rare Disease Diagnosis", authors: ["د. أمل الجابري", "د. يوسف المنصور"], abstract: "تطبيق نماذج التعلم العميق في الكشف المبكر عن الأمراض النادرة", status: "submitted", field: "ذكاء اصطناعي", keywords: ["تعلم آلي", "طب", "أمراض نادرة"], submittedDate: "2024-07-01", researcherId: "res4" },
  ];
  localStorage.setItem(STORAGE_KEYS.RESEARCHERS_DATA + "_papers", JSON.stringify(defaults));
  return defaults;
}

function savePapers(data: ResearchPaper[]) {
  localStorage.setItem(STORAGE_KEYS.RESEARCHERS_DATA + "_papers", JSON.stringify(data));
  window.dispatchEvent(new Event("brains_data_changed"));
}

function getProjects(): ResearchProject[] {
  const stored = localStorage.getItem(STORAGE_KEYS.RESEARCHERS_DATA + "_projects");
  if (stored) return JSON.parse(stored);
  const defaults = MOCK_PROJECTS;
  localStorage.setItem(STORAGE_KEYS.RESEARCHERS_DATA + "_projects", JSON.stringify(defaults));
  return defaults;
}
function saveProjects(data: ResearchProject[]) {
  localStorage.setItem(STORAGE_KEYS.RESEARCHERS_DATA + "_projects", JSON.stringify(data));
  window.dispatchEvent(new Event("brains_data_changed"));
}

type Tab = "researchers" | "papers" | "projects" | "review";
const FIELDS = ["ذكاء اصطناعي", "طب ونانو", "طاقة", "أمن معلومات", "هندسة", "اقتصاد", "علوم اجتماعية", "كيمياء", "فيزياء", "بيولوجيا", "أخرى"];

function calcWeightedScore(criteria: Record<string, number>): number {
  return Math.round(
    REVIEW_CRITERIA.reduce((sum, c) => sum + (criteria[c.key] || 0) * (c.weight / 100), 0) * 20
  );
}

export default function Researchers() {
  const { t, language } = useApp();
  const [activeTab, setActiveTab] = useState<Tab>("researchers");
  const [search, setSearch] = useState("");
  const [papers, setPapers] = useState<ResearchPaper[]>(getResearchPapers);
  const [projects, setProjects] = useState<ResearchProject[]>(getProjects);
  const [showPaperForm, setShowPaperForm] = useState(false);
  const [showProjectForm, setShowProjectForm] = useState(false);
  const [editPaper, setEditPaper] = useState<ResearchPaper | null>(null);
  const [editProject, setEditProject] = useState<ResearchProject | null>(null);

  // Advanced Peer Review states
  const [reviewStep, setReviewStep] = useState<"assign" | "evaluate" | "decide">("assign");
  const [reviewPaper, setReviewPaper] = useState<ResearchPaper | null>(null);
  const [selectedJudges, setSelectedJudges] = useState<string[]>([]);
  const [currentJudgeIdx, setCurrentJudgeIdx] = useState(0);
  const [judgeScores, setJudgeScores] = useState<Record<string, number>>({});
  const [judgeNotes, setJudgeNotes] = useState("");
  const [finalDecision, setFinalDecision] = useState<"accepted" | "revision" | "rejected">("accepted");
  const [allJudgeScores, setAllJudgeScores] = useState<{ judge: string; score: number; notes: string; criteria: Record<string, number> }[]>([]);
  const [viewPaper, setViewPaper] = useState<ResearchPaper | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [paperForm, setPaperForm] = useState<Partial<ResearchPaper>>({ status: "draft", field: "ذكاء اصطناعي", keywords: [], authors: [] });
  const [projectForm, setProjectForm] = useState<Partial<ResearchProject>>({ status: "active", progress: 0, team: 1 });
  const [authorInput, setAuthorInput] = useState("");

  const filteredPapers = papers.filter(p => {
    const title = language === "ar" ? p.titleAr : p.titleEn;
    return title.toLowerCase().includes(search.toLowerCase()) || p.field.includes(search);
  });
  const filteredProjects = projects.filter(p => {
    const title = language === "ar" ? p.title : p.titleEn;
    return title.toLowerCase().includes(search.toLowerCase());
  });
  const filteredResearchers = MOCK_RESEARCHERS.filter(r => {
    const name = language === "ar" ? r.name : r.nameEn;
    return name.toLowerCase().includes(search.toLowerCase()) || r.specialization.toLowerCase().includes(search.toLowerCase());
  });

  const pendingReview = papers.filter(p => p.status === "submitted" || p.status === "under_review");
  const completedReview = papers.filter(p => p.reviewScore !== undefined || p.finalDecision);

  const totalPublished = papers.filter(p => p.status === "published").length;
  const underReview = papers.filter(p => p.status === "under_review").length;
  const totalCitations = MOCK_RESEARCHERS.reduce((s, r) => s + r.citations, 0);

  const openReview = (paper: ResearchPaper) => {
    setReviewPaper(paper);
    setSelectedJudges(paper.assignedJudges || []);
    setAllJudgeScores(paper.judgeScores || []);
    setReviewStep("assign");
    setCurrentJudgeIdx(0);
    setJudgeScores({});
    setJudgeNotes("");
  };

  const handleAssignJudges = () => {
    if (selectedJudges.length === 0) return;
    const updated = papers.map(p => p.id === reviewPaper?.id
      ? { ...p, assignedJudges: selectedJudges, status: "under_review" as const }
      : p
    );
    setPapers(updated); savePapers(updated);
    setReviewPaper(prev => prev ? { ...prev, assignedJudges: selectedJudges, status: "under_review" } : null);
    setReviewStep("evaluate");
  };

  const handleSubmitJudgeScore = () => {
    const weightedScore = calcWeightedScore(judgeScores);
    const judge = selectedJudges[currentJudgeIdx];
    const entry = { judge, score: weightedScore, notes: judgeNotes, criteria: { ...judgeScores } };
    const newScores = [...allJudgeScores.filter(s => s.judge !== judge), entry];
    setAllJudgeScores(newScores);

    if (currentJudgeIdx < selectedJudges.length - 1) {
      setCurrentJudgeIdx(idx => idx + 1);
      setJudgeScores({});
      setJudgeNotes("");
    } else {
      setReviewStep("decide");
    }
  };

  const handleFinalDecision = () => {
    if (!reviewPaper) return;
    const avgScore = allJudgeScores.length > 0
      ? Math.round(allJudgeScores.reduce((s, j) => s + j.score, 0) / allJudgeScores.length)
      : 0;
    const newStatus = finalDecision === "accepted" ? "approved" as const
      : finalDecision === "rejected" ? "rejected" as const
      : "revision_required" as const;

    const updated = papers.map(p => p.id === reviewPaper.id ? {
      ...p,
      status: newStatus,
      reviewScore: avgScore,
      judgeScores: allJudgeScores,
      finalDecision,
      decisionDate: new Date().toISOString(),
    } : p);
    setPapers(updated); savePapers(updated);
    setReviewPaper(null);

    // Trigger notification
    window.dispatchEvent(new CustomEvent("brains_review_decision", {
      detail: { title: reviewPaper.titleAr, decision: finalDecision, score: avgScore }
    }));
  };

  const handleSavePaper = () => {
    if (!paperForm.titleAr?.trim()) return;
    if (editPaper) {
      const updated = papers.map(p => p.id === editPaper.id ? { ...p, ...paperForm } as ResearchPaper : p);
      setPapers(updated); savePapers(updated);
    } else {
      const newP: ResearchPaper = {
        id: `p_${Date.now()}`, titleAr: "", titleEn: "", authors: [], abstract: "",
        status: "draft", field: "", keywords: [], submittedDate: new Date().toISOString().split("T")[0],
        researcherId: "res1", ...paperForm
      } as ResearchPaper;
      const updated = [newP, ...papers]; setPapers(updated); savePapers(updated);
    }
    setShowPaperForm(false);
  };

  const handleSaveProject = () => {
    if (!projectForm.title?.trim()) return;
    if (editProject) {
      const updated = projects.map(p => p.id === editProject.id ? { ...p, ...projectForm } as ResearchProject : p);
      setProjects(updated); saveProjects(updated);
    } else {
      const newP: ResearchProject = {
        id: `proj_${Date.now()}`, title: "", titleEn: "", leadResearcher: "", team: 1,
        field: "", status: "active", progress: 0, startDate: new Date().toISOString().split("T")[0], ...projectForm
      } as ResearchProject;
      const updated = [newP, ...projects]; setProjects(updated); saveProjects(updated);
    }
    setShowProjectForm(false);
  };

  const deletePaper = (id: string) => {
    if (!confirm(t("حذف هذا البحث؟", "Delete this paper?"))) return;
    const updated = papers.filter(p => p.id !== id); setPapers(updated); savePapers(updated);
  };
  const deleteProject = (id: string) => {
    if (!confirm(t("حذف هذا المشروع؟", "Delete this project?"))) return;
    const updated = projects.filter(p => p.id !== id); setProjects(updated); saveProjects(updated);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => setPaperForm(f => ({ ...f, fileUrl: ev.target?.result as string }));
    reader.readAsDataURL(file);
  };

  const TABS: { id: Tab; ar: string; en: string; count?: number }[] = [
    { id: "researchers", ar: "الباحثون", en: "Researchers", count: MOCK_RESEARCHERS.length },
    { id: "papers", ar: "الأبحاث", en: "Research Papers", count: papers.length },
    { id: "projects", ar: "المشاريع", en: "Projects", count: projects.length },
    { id: "review", ar: "التحكيم العلمي", en: "Peer Review", count: pendingReview.length },
  ];

  const avgReviewScore = completedReview.length > 0
    ? Math.round(completedReview.reduce((s, p) => s + (p.reviewScore || 0), 0) / completedReview.length)
    : 0;

  return (
    <div className="space-y-6 animate-slide-in">
      <div className="page-header flex flex-col sm:flex-row sm:items-center gap-4">
        <div>
          <h1 className="section-title">{t("مركز الباحثين والتحكيم العلمي", "Research Center & Peer Review")}</h1>
          <p className="section-subtitle">{t("إدارة الأبحاث والمشاريع مع نظام تحكيم علمي متكامل", "Manage research with integrated scientific peer review system")}</p>
        </div>
        <div className="flex gap-2 sm:ms-auto">
          {activeTab === "papers" && (
            <button onClick={() => { setEditPaper(null); setPaperForm({ status: "draft", field: "ذكاء اصطناعي", keywords: [], authors: [], submittedDate: new Date().toISOString().split("T")[0] }); setShowPaperForm(true); }}
                    className="btn-primary text-sm py-2 gap-1"><Plus className="w-4 h-4" />{t("بحث جديد", "New Paper")}</button>
          )}
          {activeTab === "projects" && (
            <button onClick={() => { setEditProject(null); setProjectForm({ status: "active", progress: 0, team: 1, startDate: new Date().toISOString().split("T")[0] }); setShowProjectForm(true); }}
                    className="btn-primary text-sm py-2 gap-1"><Plus className="w-4 h-4" />{t("مشروع جديد", "New Project")}</button>
          )}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { icon: Users, label: t("الباحثون", "Researchers"), value: MOCK_RESEARCHERS.length, color: "text-blue-500", bg: "bg-blue-500/10" },
          { icon: BookOpen, label: t("الأبحاث المنشورة", "Published"), value: totalPublished, color: "text-emerald-500", bg: "bg-emerald-500/10" },
          { icon: Clock, label: t("قيد التحكيم", "Under Review"), value: pendingReview.length, color: "text-amber-500", bg: "bg-amber-500/10" },
          { icon: BarChart2, label: t("متوسط التحكيم", "Avg Review Score"), value: `${avgReviewScore}%`, color: "text-purple-500", bg: "bg-purple-500/10" },
        ].map(s => (
          <div key={s.label} className="stat-card">
            <div className={`w-11 h-11 rounded-xl ${s.bg} flex items-center justify-center mb-3`}><s.icon className={`w-5 h-5 ${s.color}`} /></div>
            <p className="text-2xl font-bold text-foreground">{s.value}</p>
            <p className="text-xs text-muted-foreground">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-1 p-1 bg-muted rounded-xl w-fit">
        {TABS.map(tab => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-all ${activeTab === tab.id ? "bg-card shadow text-foreground" : "text-muted-foreground hover:text-foreground"}`}>
            {t(tab.ar, tab.en)}
            {tab.count !== undefined && (
              <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${activeTab === tab.id ? "bg-primary/10 text-primary" : "bg-muted-foreground/20"}`}>{tab.count}</span>
            )}
          </button>
        ))}
      </div>

      <div className="relative max-w-md">
        <Search className="absolute start-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <input type="text" placeholder={t("بحث...", "Search...")} value={search} onChange={e => setSearch(e.target.value)} className="form-input ps-9 py-2.5 text-sm" />
      </div>

      {/* ============ RESEARCHERS TAB ============ */}
      {activeTab === "researchers" && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {filteredResearchers.map(r => (
            <div key={r.id} className="rounded-2xl border border-border bg-card p-5 card-hover">
              <div className="flex items-start gap-4 mb-3">
                <img src={r.avatar} alt={r.name} className="w-14 h-14 rounded-2xl object-cover shrink-0" />
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-foreground text-sm">{language === "ar" ? r.name : r.nameEn}</h3>
                  <p className="text-xs text-muted-foreground">{r.title}</p>
                  <p className="text-xs text-primary">{r.institution}</p>
                </div>
                <span className={`badge text-[10px] ${r.status === "active" ? "status-active" : "status-inactive"}`}>
                  {t(r.status === "active" ? "نشط" : "غير نشط", r.status === "active" ? "Active" : "Inactive")}
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5 mb-3">
                {r.researchFields.map(f => <span key={f} className="px-2 py-0.5 bg-primary/10 text-primary rounded-full text-[10px] font-medium">{f}</span>)}
              </div>
              <div className="grid grid-cols-3 gap-3 pt-3 border-t border-border/50">
                <div className="text-center"><p className="font-bold text-foreground text-sm">{r.publications}</p><p className="text-[10px] text-muted-foreground">{t("بحث", "Papers")}</p></div>
                <div className="text-center"><p className="font-bold text-foreground text-sm">{r.citations}</p><p className="text-[10px] text-muted-foreground">{t("اقتباس", "Citations")}</p></div>
                <div className="text-center"><p className="font-bold text-foreground text-sm">{r.projects}</p><p className="text-[10px] text-muted-foreground">{t("مشروع", "Projects")}</p></div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ============ PAPERS TAB ============ */}
      {activeTab === "papers" && (
        <div className="space-y-3">
          {filteredPapers.map(paper => {
            const status = RESEARCH_STATUS[paper.status as keyof typeof RESEARCH_STATUS];
            return (
              <div key={paper.id} className="rounded-2xl border border-border bg-card p-5 card-hover group">
                <div className="flex items-start gap-3">
                  <BookOpen className="w-5 h-5 text-primary mt-0.5 shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2 flex-wrap">
                      <h3 className="font-semibold text-foreground text-sm">{language === "ar" ? paper.titleAr : paper.titleEn}</h3>
                      <span className={`badge text-[10px] ${status.color}`}>{t(status.ar, status.en)}</span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5">{paper.authors.join("، ")}</p>
                    {paper.abstract && <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{paper.abstract}</p>}
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      <span className="badge bg-primary/10 text-primary text-[10px]">{paper.field}</span>
                      {paper.journal && <span className="badge bg-muted text-muted-foreground text-[10px]">{paper.journal}</span>}
                      {paper.reviewScore !== undefined && (
                        <span className={`badge text-[10px] ${paper.reviewScore >= 80 ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400" : "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400"}`}>
                          ⭐ {paper.reviewScore}%
                        </span>
                      )}
                      {paper.finalDecision && (
                        <span className={`badge text-[10px] ${paper.finalDecision === "accepted" ? "status-active" : paper.finalDecision === "rejected" ? "status-inactive" : "status-pending"}`}>
                          {t(paper.finalDecision === "accepted" ? "مقبول" : paper.finalDecision === "rejected" ? "مرفوض" : "تعديل مطلوب",
                             paper.finalDecision === "accepted" ? "Accepted" : paper.finalDecision === "rejected" ? "Rejected" : "Revision")}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1 mt-3 pt-2 border-t border-border/50">
                  <button onClick={() => setViewPaper(paper)} className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-primary">
                    <Eye className="w-3.5 h-3.5" />
                  </button>
                  {(paper.status === "submitted" || paper.status === "under_review") && (
                    <button onClick={() => openReview(paper)} className="px-2 py-1 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 text-xs font-medium">
                      {t("📋 تحكيم", "📋 Review")}
                    </button>
                  )}
                  <button onClick={() => { setEditPaper(paper); setPaperForm({ ...paper }); setShowPaperForm(true); }}
                          className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-primary">
                    <Edit className="w-3.5 h-3.5" />
                  </button>
                  <button onClick={() => deletePaper(paper.id)} className="p-1.5 rounded-lg hover:bg-red-500/10 text-muted-foreground hover:text-red-500">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
          {filteredPapers.length === 0 && (
            <div className="text-center py-12 text-muted-foreground"><FileText className="w-10 h-10 mx-auto mb-2 opacity-20" /><p className="text-sm">{t("لا توجد أبحاث", "No papers found")}</p></div>
          )}
        </div>
      )}

      {/* ============ PROJECTS TAB ============ */}
      {activeTab === "projects" && (
        <div className="space-y-3">
          {filteredProjects.map(project => {
            const status = RESEARCH_STATUS[project.status as keyof typeof RESEARCH_STATUS] || { ar: project.status, en: project.status, color: "status-review" };
            return (
              <div key={project.id} className="rounded-2xl border border-border bg-card p-5 card-hover">
                <div className="flex items-start gap-3">
                  <FlaskConical className="w-5 h-5 text-teal-500 mt-0.5 shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2 flex-wrap">
                      <h3 className="font-semibold text-foreground text-sm">{language === "ar" ? project.title : project.titleEn}</h3>
                      <span className={`badge text-[10px] ${status.color}`}>{t(status.ar, status.en)}</span>
                    </div>
                    <p className="text-xs text-muted-foreground">{t("الباحث الرئيسي:", "Lead:")} {project.leadResearcher}</p>
                    <div className="flex flex-wrap gap-1.5 mt-1">
                      <span className="badge bg-teal-500/10 text-teal-600 dark:text-teal-400 text-[10px]">{project.field}</span>
                      <span className="badge bg-muted text-muted-foreground text-[10px]">{project.team} {t("باحث", "researchers")}</span>
                      {project.budget && <span className="badge bg-muted text-muted-foreground text-[10px]">{project.budget.toLocaleString()} BD</span>}
                    </div>
                    <div className="mt-3">
                      <div className="flex justify-between text-xs text-muted-foreground mb-1">
                        <span>{t("الإنجاز", "Progress")}</span><span>{project.progress}%</span>
                      </div>
                      <div className="w-full bg-muted rounded-full h-2">
                        <div className="h-2 rounded-full transition-all" style={{ width: `${project.progress}%`, background: "linear-gradient(90deg, #1B6CB5, #0694A2)" }} />
                      </div>
                    </div>
                  </div>
                </div>
                <div className="flex gap-1 mt-3 pt-2 border-t border-border/50">
                  <button onClick={() => { setEditProject(project); setProjectForm({ ...project }); setShowProjectForm(true); }}
                          className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-primary"><Edit className="w-3.5 h-3.5" /></button>
                  <button onClick={() => deleteProject(project.id)} className="p-1.5 rounded-lg hover:bg-red-500/10 text-muted-foreground hover:text-red-500"><Trash2 className="w-3.5 h-3.5" /></button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ============ PEER REVIEW TAB (FULL SYSTEM) ============ */}
      {activeTab === "review" && (
        <div className="space-y-6">
          {/* Pipeline Overview */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: t("انتظار التعيين", "Awaiting Assignment"), count: papers.filter(p => p.status === "submitted" && !p.assignedJudges?.length).length, color: "bg-amber-500/10 text-amber-600 dark:text-amber-400", icon: Clock },
              { label: t("قيد التحكيم", "Under Review"), count: papers.filter(p => p.status === "under_review").length, color: "bg-blue-500/10 text-blue-600 dark:text-blue-400", icon: Users },
              { label: t("المقبولة", "Accepted"), count: papers.filter(p => p.finalDecision === "accepted").length, color: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400", icon: CheckCircle },
              { label: t("المرفوضة", "Rejected"), count: papers.filter(p => p.finalDecision === "rejected").length, color: "bg-red-500/10 text-red-600 dark:text-red-400", icon: XCircle },
            ].map(stat => (
              <div key={stat.label} className={`stat-card ${stat.color}`}>
                <stat.icon className="w-5 h-5 mb-2" />
                <p className="text-xl font-bold">{stat.count}</p>
                <p className="text-xs opacity-80">{stat.label}</p>
              </div>
            ))}
          </div>

          {/* Pending Papers Queue */}
          <div className="rounded-2xl border border-border bg-card overflow-hidden">
            <div className="px-5 py-4 border-b border-border flex items-center justify-between">
              <h3 className="font-semibold text-foreground flex items-center gap-2">
                <Clock className="w-5 h-5 text-amber-500" />
                {t("قائمة انتظار التحكيم", "Peer Review Queue")}
                <span className="badge bg-amber-500/10 text-amber-600 text-xs">{pendingReview.length}</span>
              </h3>
            </div>
            <div className="divide-y divide-border">
              {pendingReview.map(paper => (
                <div key={paper.id} className="px-5 py-4 hover:bg-muted/30 transition-colors">
                  <div className="flex items-start gap-4">
                    <div className="flex-1 min-w-0">
                      <h4 className="font-semibold text-foreground text-sm mb-0.5">{language === "ar" ? paper.titleAr : paper.titleEn}</h4>
                      <p className="text-xs text-muted-foreground">{paper.authors.join("، ")} • {paper.field}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{t("تاريخ التقديم:", "Submitted:")} {new Date(paper.submittedDate).toLocaleDateString(language === "ar" ? "ar-BH" : "en-BH")}</p>
                      {paper.assignedJudges?.length ? (
                        <div className="flex flex-wrap gap-1 mt-1.5">
                          {paper.assignedJudges.map(j => (
                            <span key={j} className="badge bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 text-[10px]">👤 {j}</span>
                          ))}
                        </div>
                      ) : (
                        <span className="badge bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 text-[10px] mt-1.5">{t("⚠️ لم يُعيَّن محكم بعد", "⚠️ No judge assigned")}</span>
                      )}
                    </div>
                    <button onClick={() => openReview(paper)}
                            className="btn-primary text-xs py-2 px-4 shrink-0">
                      {paper.assignedJudges?.length ? t("متابعة التحكيم", "Continue Review") : t("بدء التحكيم", "Start Review")}
                    </button>
                  </div>
                </div>
              ))}
              {pendingReview.length === 0 && (
                <div className="py-12 text-center text-muted-foreground">
                  <CheckCircle className="w-10 h-10 mx-auto mb-2 text-emerald-500 opacity-50" />
                  <p className="text-sm">{t("✅ لا توجد أبحاث تنتظر التحكيم", "✅ No papers awaiting review")}</p>
                </div>
              )}
            </div>
          </div>

          {/* Completed Reviews Table */}
          {completedReview.length > 0 && (
            <div className="rounded-2xl border border-border bg-card overflow-hidden">
              <div className="px-5 py-4 border-b border-border">
                <h3 className="font-semibold text-foreground flex items-center gap-2">
                  <Award className="w-5 h-5 text-emerald-500" />
                  {t("التحكيمات المنجزة", "Completed Reviews")}
                </h3>
              </div>
              <div className="overflow-x-auto">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>{t("البحث", "Paper")}</th>
                      <th>{t("المحكمون", "Judges")}</th>
                      <th>{t("متوسط الدرجة", "Avg Score")}</th>
                      <th>{t("القرار", "Decision")}</th>
                      <th>{t("التاريخ", "Date")}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {completedReview.map(paper => (
                      <tr key={paper.id}>
                        <td>
                          <p className="font-medium text-foreground text-xs truncate max-w-48">{language === "ar" ? paper.titleAr : paper.titleEn}</p>
                          <p className="text-[10px] text-muted-foreground">{paper.authors[0]}</p>
                        </td>
                        <td>
                          <div className="flex flex-wrap gap-1">
                            {(paper.assignedJudges || []).slice(0, 2).map(j => (
                              <span key={j} className="badge bg-muted text-muted-foreground text-[10px]">{j.split(" ").pop()}</span>
                            ))}
                            {(paper.assignedJudges || []).length > 2 && <span className="badge bg-muted text-muted-foreground text-[10px]">+{(paper.assignedJudges || []).length - 2}</span>}
                          </div>
                        </td>
                        <td>
                          <div className="flex items-center gap-2">
                            <div className="w-12 h-1.5 bg-muted rounded-full overflow-hidden">
                              <div className={`h-full rounded-full ${(paper.reviewScore || 0) >= 80 ? "bg-emerald-500" : "bg-amber-500"}`}
                                   style={{ width: `${paper.reviewScore || 0}%` }} />
                            </div>
                            <span className={`text-xs font-bold ${(paper.reviewScore || 0) >= 80 ? "text-emerald-600" : "text-amber-600"}`}>
                              {paper.reviewScore || 0}%
                            </span>
                          </div>
                        </td>
                        <td>
                          <span className={`badge text-xs ${paper.finalDecision === "accepted" ? "status-active" : paper.finalDecision === "rejected" ? "status-inactive" : "status-pending"}`}>
                            {paper.finalDecision === "accepted" ? t("✅ مقبول", "✅ Accepted")
                              : paper.finalDecision === "rejected" ? t("❌ مرفوض", "❌ Rejected")
                              : t("✏️ تعديل", "✏️ Revision")}
                          </span>
                        </td>
                        <td className="text-xs text-muted-foreground">
                          {paper.decisionDate ? new Date(paper.decisionDate).toLocaleDateString(language === "ar" ? "ar-BH" : "en-BH") : "-"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ============ REVIEW WORKFLOW MODAL ============ */}
      {reviewPaper && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-card rounded-2xl border border-border w-full max-w-2xl shadow-2xl my-4 animate-slide-in overflow-hidden">
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-border" style={{ background: "linear-gradient(135deg, #071428, #0d1a35)" }}>
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-white text-lg">{t("نظام التحكيم العلمي", "Scientific Peer Review System")}</h3>
                <button onClick={() => setReviewPaper(null)}><X className="w-4 h-4 text-white/60 hover:text-white" /></button>
              </div>
              <p className="text-blue-300 text-xs mt-0.5 truncate">{reviewPaper.titleAr}</p>

              {/* Steps */}
              <div className="flex items-center gap-0 mt-3">
                {[
                  { id: "assign", ar: "تعيين المحكمين", en: "Assign Judges" },
                  { id: "evaluate", ar: "التقييم", en: "Evaluate" },
                  { id: "decide", ar: "القرار النهائي", en: "Final Decision" },
                ].map((step, idx) => (
                  <div key={step.id} className="flex items-center gap-0">
                    <div className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium transition-all ${reviewStep === step.id ? "bg-primary text-white" : "bg-white/10 text-white/60"}`}>
                      <span className="w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-bold border border-current">{idx + 1}</span>
                      {t(step.ar, step.en)}
                    </div>
                    {idx < 2 && <ChevronRight className="w-4 h-4 text-white/30 mx-1" />}
                  </div>
                ))}
              </div>
            </div>

            <div className="p-6">
              {/* STEP 1: ASSIGN JUDGES */}
              {reviewStep === "assign" && (
                <div className="space-y-4">
                  <div>
                    <h4 className="font-semibold text-foreground mb-1">{t("اختر المحكمين", "Select Judges")}</h4>
                    <p className="text-xs text-muted-foreground mb-3">{t("يُوصى بـ 2-3 محكمين لكل بحث لضمان الموضوعية", "2-3 judges recommended per paper for objectivity")}</p>
                    <div className="grid grid-cols-2 gap-2">
                      {JUDGES.map(judge => (
                        <button key={judge} onClick={() => setSelectedJudges(prev =>
                          prev.includes(judge) ? prev.filter(j => j !== judge) : [...prev, judge]
                        )} className={`flex items-center gap-2 p-3 rounded-xl border-2 text-sm text-start transition-all ${selectedJudges.includes(judge) ? "border-primary bg-primary/5 text-primary" : "border-border hover:border-muted-foreground text-foreground"}`}>
                          <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${selectedJudges.includes(judge) ? "border-primary bg-primary" : "border-muted-foreground"}`}>
                            {selectedJudges.includes(judge) && <Check className="w-3 h-3 text-white" />}
                          </div>
                          <span className="text-xs">{judge}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                  {selectedJudges.length > 0 && (
                    <div className="p-3 rounded-xl bg-primary/5 border border-primary/20">
                      <p className="text-xs text-primary font-semibold">{t(`✓ تم اختيار ${selectedJudges.length} محكمين`, `✓ ${selectedJudges.length} judges selected`)}</p>
                    </div>
                  )}
                  <div className="flex gap-3">
                    <button onClick={() => setReviewPaper(null)} className="btn-outline flex-1">{t("إلغاء", "Cancel")}</button>
                    <button onClick={handleAssignJudges} disabled={selectedJudges.length === 0} className="btn-primary flex-1 gap-2">
                      <Send className="w-4 h-4" />{t("تعيين وبدء التقييم", "Assign & Start")}
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 2: EVALUATE */}
              {reviewStep === "evaluate" && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-semibold text-foreground">{t("نموذج تقييم المحكم", "Judge Evaluation Form")}</h4>
                      <p className="text-xs text-primary mt-0.5">👤 {selectedJudges[currentJudgeIdx]} ({currentJudgeIdx + 1}/{selectedJudges.length})</p>
                    </div>
                    <div className="text-center">
                      <p className="text-2xl font-bold text-primary">{calcWeightedScore(judgeScores)}%</p>
                      <p className="text-[10px] text-muted-foreground">{t("الدرجة المرجحة", "Weighted Score")}</p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    {REVIEW_CRITERIA.map(criterion => (
                      <div key={criterion.key}>
                        <div className="flex justify-between items-center mb-2">
                          <div>
                            <span className="text-sm font-medium text-foreground">{t(criterion.arLabel, criterion.enLabel)}</span>
                            <span className="text-xs text-muted-foreground ms-1">({criterion.weight}%)</span>
                          </div>
                          <span className="text-sm font-bold text-primary">{judgeScores[criterion.key] || 0}/5</span>
                        </div>
                        <div className="flex gap-2">
                          {[1, 2, 3, 4, 5].map(val => (
                            <button key={val} onClick={() => setJudgeScores(prev => ({ ...prev, [criterion.key]: val }))}
                                    className={`flex-1 h-10 rounded-xl text-sm font-bold transition-all border-2 ${(judgeScores[criterion.key] || 0) >= val ? "border-primary bg-primary text-white" : "border-border text-muted-foreground hover:border-primary/50"}`}>
                              {val}
                            </button>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-foreground mb-1">{t("ملاحظات المحكم", "Reviewer Notes")}</label>
                    <textarea value={judgeNotes} onChange={e => setJudgeNotes(e.target.value)} rows={3}
                              className="form-input resize-none text-sm"
                              placeholder={t("اكتب ملاحظاتك التفصيلية هنا...", "Write detailed notes here...")} />
                  </div>

                  {/* Previous judges scores */}
                  {allJudgeScores.length > 0 && (
                    <div className="p-3 rounded-xl bg-muted/30 border border-border">
                      <p className="text-xs font-semibold text-foreground mb-2">{t("تقييمات سابقة:", "Previous Scores:")}</p>
                      {allJudgeScores.map(s => (
                        <div key={s.judge} className="flex items-center justify-between text-xs py-1">
                          <span className="text-muted-foreground">👤 {s.judge}</span>
                          <span className={`font-bold ${s.score >= 80 ? "text-emerald-500" : "text-amber-500"}`}>{s.score}%</span>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="flex gap-3">
                    <button onClick={() => setReviewStep("assign")} className="btn-outline">{t("رجوع", "Back")}</button>
                    <button onClick={handleSubmitJudgeScore} disabled={Object.keys(judgeScores).length < REVIEW_CRITERIA.length} className="btn-primary flex-1 gap-2">
                      {currentJudgeIdx < selectedJudges.length - 1
                        ? <><ChevronRight className="w-4 h-4" />{t("المحكم التالي", "Next Judge")}</>
                        : <><Award className="w-4 h-4" />{t("إنهاء التقييمات", "Finish Evaluations")}</>
                      }
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 3: FINAL DECISION */}
              {reviewStep === "decide" && (
                <div className="space-y-5">
                  <div>
                    <h4 className="font-semibold text-foreground mb-1">{t("القرار النهائي", "Final Decision")}</h4>
                    <p className="text-xs text-muted-foreground">{t("بناءً على تقييمات جميع المحكمين", "Based on all judges' evaluations")}</p>
                  </div>

                  {/* Scores Summary */}
                  <div className="rounded-xl border border-border bg-muted/30 p-4">
                    <h5 className="text-sm font-semibold text-foreground mb-3">{t("ملخص التقييمات", "Evaluation Summary")}</h5>
                    <div className="space-y-2">
                      {allJudgeScores.map(s => (
                        <div key={s.judge} className="space-y-1">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-medium text-foreground">👤 {s.judge}</span>
                            <span className={`text-sm font-bold ${s.score >= 80 ? "text-emerald-500" : s.score >= 60 ? "text-amber-500" : "text-red-500"}`}>{s.score}%</span>
                          </div>
                          <div className="w-full bg-muted rounded-full h-1.5">
                            <div className={`h-1.5 rounded-full ${s.score >= 80 ? "bg-emerald-500" : s.score >= 60 ? "bg-amber-500" : "bg-red-500"}`} style={{ width: `${s.score}%` }} />
                          </div>
                          {s.notes && <p className="text-[10px] text-muted-foreground italic">{s.notes}</p>}
                        </div>
                      ))}
                    </div>
                    <div className="mt-3 pt-3 border-t border-border">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-semibold text-foreground">{t("المتوسط الموزون", "Weighted Average")}</span>
                        <span className="text-xl font-bold text-primary">
                          {allJudgeScores.length > 0 ? Math.round(allJudgeScores.reduce((s, j) => s + j.score, 0) / allJudgeScores.length) : 0}%
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Decision Buttons */}
                  <div>
                    <p className="text-sm font-semibold text-foreground mb-3">{t("اتخاذ القرار النهائي", "Make Final Decision")}</p>
                    <div className="grid grid-cols-3 gap-3">
                      {[
                        { val: "accepted" as const, ar: "قبول البحث", en: "Accept Paper", icon: CheckCircle, color: "border-emerald-500 bg-emerald-500/5 text-emerald-600 dark:text-emerald-400" },
                        { val: "revision" as const, ar: "طلب تعديل", en: "Request Revision", icon: AlertCircle, color: "border-amber-500 bg-amber-500/5 text-amber-600 dark:text-amber-400" },
                        { val: "rejected" as const, ar: "رفض البحث", en: "Reject Paper", icon: XCircle, color: "border-red-500 bg-red-500/5 text-red-600 dark:text-red-400" },
                      ].map(opt => (
                        <button key={opt.val} onClick={() => setFinalDecision(opt.val)}
                                className={`p-4 rounded-xl border-2 text-center transition-all ${finalDecision === opt.val ? opt.color : "border-border hover:border-muted-foreground"}`}>
                          <opt.icon className={`w-6 h-6 mx-auto mb-1.5 ${finalDecision === opt.val ? "" : "text-muted-foreground"}`} />
                          <p className="text-xs font-semibold">{t(opt.ar, opt.en)}</p>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <button onClick={() => setReviewStep("evaluate")} className="btn-outline">{t("رجوع", "Back")}</button>
                    <button onClick={handleFinalDecision} className="btn-primary flex-1 gap-2">
                      <Check className="w-4 h-4" />{t("إصدار القرار النهائي", "Issue Final Decision")}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Paper Detail View Modal */}
      {viewPaper && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-card rounded-2xl border border-border p-6 w-full max-w-lg shadow-2xl animate-slide-in max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-foreground">{t("تفاصيل البحث", "Paper Details")}</h3>
              <button onClick={() => setViewPaper(null)}><X className="w-4 h-4 text-muted-foreground" /></button>
            </div>
            <div className="space-y-3">
              <div><p className="text-xs text-muted-foreground">{t("العنوان بالعربية", "Arabic Title")}</p><p className="font-semibold text-foreground">{viewPaper.titleAr}</p></div>
              {viewPaper.titleEn && <div><p className="text-xs text-muted-foreground">English Title</p><p className="font-semibold text-foreground">{viewPaper.titleEn}</p></div>}
              <div><p className="text-xs text-muted-foreground">{t("المؤلفون", "Authors")}</p><p className="text-sm text-foreground">{viewPaper.authors.join("، ")}</p></div>
              <div><p className="text-xs text-muted-foreground">{t("الملخص", "Abstract")}</p><p className="text-sm text-foreground leading-relaxed">{viewPaper.abstract}</p></div>
              <div className="grid grid-cols-2 gap-3">
                <div><p className="text-xs text-muted-foreground">{t("المجال", "Field")}</p><p className="text-sm font-medium text-foreground">{viewPaper.field}</p></div>
                <div><p className="text-xs text-muted-foreground">{t("الحالة", "Status")}</p><span className={`badge text-xs ${RESEARCH_STATUS[viewPaper.status]?.color}`}>{t(RESEARCH_STATUS[viewPaper.status]?.ar, RESEARCH_STATUS[viewPaper.status]?.en)}</span></div>
              </div>
              {viewPaper.journal && <div><p className="text-xs text-muted-foreground">{t("المجلة", "Journal")}</p><p className="text-sm text-foreground">{viewPaper.journal}</p></div>}
              {viewPaper.doi && <div><p className="text-xs text-muted-foreground">DOI</p><p className="text-sm font-mono text-primary">{viewPaper.doi}</p></div>}
              {viewPaper.reviewScore !== undefined && (
                <div className="p-3 rounded-xl bg-primary/5 border border-primary/20">
                  <p className="text-xs text-muted-foreground mb-1">{t("درجة التحكيم", "Review Score")}</p>
                  <p className="text-2xl font-bold text-primary">{viewPaper.reviewScore}%</p>
                  {viewPaper.reviewNotes && <p className="text-xs text-muted-foreground mt-1">{viewPaper.reviewNotes}</p>}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Paper Form Modal */}
      {showPaperForm && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-card rounded-2xl border border-border p-6 w-full max-w-lg shadow-2xl my-4 animate-slide-in">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-foreground">{editPaper ? t("تعديل البحث", "Edit Paper") : t("بحث علمي جديد", "New Research Paper")}</h3>
              <button onClick={() => setShowPaperForm(false)}><X className="w-4 h-4 text-muted-foreground" /></button>
            </div>
            <input ref={fileInputRef} type="file" accept=".pdf,.doc,.docx" className="hidden" onChange={handleFileUpload} />
            <div className="space-y-3 max-h-[65vh] overflow-y-auto">
              <button onClick={() => fileInputRef.current?.click()} className="w-full border-2 border-dashed border-border rounded-xl p-3 text-center hover:border-primary hover:bg-primary/5 transition-all text-sm text-muted-foreground">
                <Upload className="w-5 h-5 mx-auto mb-1 text-primary" />
                {paperForm.fileUrl ? t("✓ ملف مرفق", "✓ File attached") : t("رفع ملف البحث (PDF/Word)", "Upload research file")}
              </button>
              <div><label className="block text-xs font-semibold text-foreground mb-1">{t("العنوان بالعربية", "Arabic Title")} *</label>
                <input type="text" dir="rtl" value={paperForm.titleAr || ""} onChange={e => setPaperForm(f => ({ ...f, titleAr: e.target.value }))} className="form-input text-sm" /></div>
              <div><label className="block text-xs font-semibold text-foreground mb-1">{t("العنوان بالإنجليزية", "English Title")}</label>
                <input type="text" dir="ltr" value={paperForm.titleEn || ""} onChange={e => setPaperForm(f => ({ ...f, titleEn: e.target.value }))} className="form-input text-sm" /></div>
              <div><label className="block text-xs font-semibold text-foreground mb-1">{t("الملخص", "Abstract")}</label>
                <textarea value={paperForm.abstract || ""} onChange={e => setPaperForm(f => ({ ...f, abstract: e.target.value }))} className="form-input resize-none h-20 text-sm" /></div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="block text-xs font-semibold text-foreground mb-1">{t("المجال", "Field")}</label>
                  <select value={paperForm.field} onChange={e => setPaperForm(f => ({ ...f, field: e.target.value }))} className="form-input text-sm">
                    {FIELDS.map(f => <option key={f} value={f}>{f}</option>)}
                  </select></div>
                <div><label className="block text-xs font-semibold text-foreground mb-1">{t("الحالة", "Status")}</label>
                  <select value={paperForm.status} onChange={e => setPaperForm(f => ({ ...f, status: e.target.value as any }))} className="form-input text-sm">
                    {Object.entries(RESEARCH_STATUS).map(([k, v]) => <option key={k} value={k}>{t(v.ar, v.en)}</option>)}
                  </select></div>
              </div>
              <div><label className="block text-xs font-semibold text-foreground mb-1">{t("المجلة", "Journal")}</label>
                <input type="text" value={paperForm.journal || ""} onChange={e => setPaperForm(f => ({ ...f, journal: e.target.value }))} className="form-input text-sm" /></div>
              <div><label className="block text-xs font-semibold text-foreground mb-1">{t("المؤلفون", "Authors")}</label>
                <div className="flex gap-2">
                  <input type="text" value={authorInput} onChange={e => setAuthorInput(e.target.value)}
                         onKeyDown={e => { if (e.key === "Enter" && authorInput) { setPaperForm(f => ({ ...f, authors: [...(f.authors || []), authorInput] })); setAuthorInput(""); }}}
                         className="form-input text-sm flex-1" placeholder={t("اضغط Enter للإضافة", "Press Enter to add")} />
                  <button onClick={() => { if (authorInput) { setPaperForm(f => ({ ...f, authors: [...(f.authors || []), authorInput] })); setAuthorInput(""); }}} className="btn-secondary text-xs py-2 px-3">{t("+", "+")}</button>
                </div>
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {(paperForm.authors || []).map((a, i) => (
                    <span key={i} className="flex items-center gap-1 px-2 py-0.5 bg-primary/10 text-primary rounded-full text-xs">
                      {a}<button onClick={() => setPaperForm(f => ({ ...f, authors: f.authors?.filter((_, j) => j !== i) }))}><X className="w-3 h-3" /></button>
                    </span>
                  ))}
                </div>
              </div>
            </div>
            <div className="flex gap-3 mt-4">
              <button onClick={() => setShowPaperForm(false)} className="btn-outline flex-1">{t("إلغاء", "Cancel")}</button>
              <button onClick={handleSavePaper} className="btn-primary flex-1 gap-2"><Check className="w-4 h-4" />{t("حفظ", "Save")}</button>
            </div>
          </div>
        </div>
      )}

      {/* Project Form Modal */}
      {showProjectForm && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-card rounded-2xl border border-border p-6 w-full max-w-md shadow-2xl animate-slide-in">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-foreground">{editProject ? t("تعديل المشروع", "Edit Project") : t("مشروع بحثي جديد", "New Research Project")}</h3>
              <button onClick={() => setShowProjectForm(false)}><X className="w-4 h-4 text-muted-foreground" /></button>
            </div>
            <div className="space-y-3">
              <div><label className="block text-xs font-semibold text-foreground mb-1">{t("عنوان المشروع", "Project Title")} *</label>
                <input type="text" dir="rtl" value={projectForm.title || ""} onChange={e => setProjectForm(f => ({ ...f, title: e.target.value }))} className="form-input text-sm" /></div>
              <div><label className="block text-xs font-semibold text-foreground mb-1">{t("الباحث الرئيسي", "Lead Researcher")}</label>
                <input type="text" value={projectForm.leadResearcher || ""} onChange={e => setProjectForm(f => ({ ...f, leadResearcher: e.target.value }))} className="form-input text-sm" /></div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="block text-xs font-semibold text-foreground mb-1">{t("المجال", "Field")}</label>
                  <select value={projectForm.field} onChange={e => setProjectForm(f => ({ ...f, field: e.target.value }))} className="form-input text-sm">
                    {FIELDS.map(field => <option key={field} value={field}>{field}</option>)}
                  </select></div>
                <div><label className="block text-xs font-semibold text-foreground mb-1">{t("حجم الفريق", "Team Size")}</label>
                  <input type="number" min={1} value={projectForm.team || 1} onChange={e => setProjectForm(f => ({ ...f, team: +e.target.value }))} className="form-input text-sm" /></div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="block text-xs font-semibold text-foreground mb-1">{t("الميزانية (BD)", "Budget (BD)")}</label>
                  <input type="number" value={projectForm.budget || ""} onChange={e => setProjectForm(f => ({ ...f, budget: +e.target.value }))} className="form-input text-sm" /></div>
                <div><label className="block text-xs font-semibold text-foreground mb-1">{t("نسبة الإنجاز %", "Progress %")}</label>
                  <input type="number" min={0} max={100} value={projectForm.progress || 0} onChange={e => setProjectForm(f => ({ ...f, progress: +e.target.value }))} className="form-input text-sm" /></div>
              </div>
              <div><label className="block text-xs font-semibold text-foreground mb-1">{t("تاريخ البدء", "Start Date")}</label>
                <input type="date" value={projectForm.startDate || ""} onChange={e => setProjectForm(f => ({ ...f, startDate: e.target.value }))} className="form-input text-sm" /></div>
              <div><label className="block text-xs font-semibold text-foreground mb-1">{t("وصف المشروع", "Description")}</label>
                <textarea value={projectForm.description || ""} onChange={e => setProjectForm(f => ({ ...f, description: e.target.value }))} className="form-input resize-none h-16 text-sm" /></div>
            </div>
            <div className="flex gap-3 mt-4">
              <button onClick={() => setShowProjectForm(false)} className="btn-outline flex-1">{t("إلغاء", "Cancel")}</button>
              <button onClick={handleSaveProject} className="btn-primary flex-1 gap-2"><Check className="w-4 h-4" />{t("حفظ", "Save")}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
