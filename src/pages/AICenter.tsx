import { useState, useRef, useEffect } from "react";
import {
  Sparkles, Send, Bot, User, Lightbulb, BookOpen, BarChart2, FileText,
  Settings, Zap, Copy, RefreshCw, PenTool, GitCompare, FlaskConical,
  UserCheck, Check, Loader2, ChevronRight, ChevronLeft, X, Plus,
  ArrowRight, Star, Brain, Clipboard
} from "lucide-react";
import { useApp } from "@/contexts/AppContext";
import { supabase, checked } from "@/lib/api";
import { FunctionsHttpError } from "@supabase/supabase-js";
import { STORAGE_KEYS } from "@/constants";



interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
  tool?: string;
}

// ── AI Service Definitions ─────────────────────────────────────────────────────
const AI_SERVICES = [
  { id: "researcher", icon: BookOpen, ar: "مساعد الباحث", en: "Research Assistant", gradient: "from-blue-500 to-blue-700", ar_desc: "خطة بحث، مراجعة لغوية، تنسيق مراجع", en_desc: "Research plan, review, references", systemPrompt: "أنت مساعد ذكي متخصص في دعم الباحثين العلميين. تساعد في إعداد خطط البحث، مراجعة اللغة العلمية، تنسيق المراجع وفق APA وIEEE، واقتراح المجلات العلمية المناسبة. أجب دائماً بشكل مفصل ومهني باللغة العربية ما لم يُطلب منك غير ذلك." },
  { id: "editor", icon: PenTool, ar: "محرر الأبحاث الذكي", en: "Smart Research Editor", gradient: "from-violet-500 to-purple-700", ar_desc: "تحسين الكتابة، اقتراحات آنية، صياغة أكاديمية", en_desc: "Writing improvement, live suggestions, academic style", systemPrompt: "أنت محرر أبحاث متخصص ذكي. دورك تحليل النص العلمي وتقديم اقتراحات تحسين فورية وشاملة تشمل: (1) الأسلوب الأكاديمي، (2) البنية المنطقية، (3) الوضوح والدقة، (4) الأخطاء اللغوية، (5) مقترحات لتقوية الحجج. قدم ملاحظاتك بشكل منظم ومفصل مع أمثلة تطبيقية محددة." },
  { id: "compare", icon: GitCompare, ar: "مقارنة الأبحاث", en: "Research Comparison", gradient: "from-teal-500 to-cyan-600", ar_desc: "تحليل التشابه، المقارنة المعمقة، الفجوات البحثية", en_desc: "Similarity analysis, deep comparison, research gaps", systemPrompt: "أنت أداة تحليل ومقارنة أبحاث متخصصة. تحلل الأبحاث المقدمة وتقارنها من حيث: (1) الموضوع والهدف، (2) المنهجية، (3) النتائج، (4) الفجوات البحثية، (5) التشابه والاختلاف. قدم تحليلاً منظماً وعميقاً مع توصيات للباحث." },
  { id: "proposal", icon: FlaskConical, ar: "مولّد المقترحات البحثية", en: "Research Proposal Generator", gradient: "from-amber-500 to-orange-600", ar_desc: "مقترح بحثي كامل، أهداف، منهجية، ميزانية", en_desc: "Full research proposal, objectives, methodology, budget", systemPrompt: "أنت متخصص في إعداد المقترحات البحثية للمؤسسات العلمية. عند تلقي موضوع أو فكرة بحثية، أنشئ مقترحاً بحثياً متكاملاً يشمل: (1) عنوان البحث، (2) الملخص التنفيذي، (3) المشكلة البحثية، (4) الأهداف والأسئلة، (5) المنهجية، (6) الإطار النظري، (7) الجدول الزمني، (8) الميزانية التقديرية، (9) الأثر المتوقع." },
  { id: "reviewer", icon: UserCheck, ar: "اقتراح المحكمين", en: "Reviewer Suggestion", gradient: "from-rose-500 to-pink-600", ar_desc: "اقتراح محكمين بناءً على التخصص والكلمات المفتاحية", en_desc: "Suggest reviewers by specialty and keywords", systemPrompt: "أنت نظام ذكي لاقتراح المحكمين العلميين. بناءً على التخصص وموضوع البحث المقدم، اقترح معايير اختيار المحكمين المثاليين مع: (1) التخصصات والكفاءات المطلوبة، (2) مجالات الخبرة اللازمة، (3) معايير الموضوعية وتجنب تعارض المصالح، (4) عدد المحكمين الموصى به، (5) نموذج رسالة التحكيم. استخدم قائمة المحكمين المتاحة إذا وُجدت." },
  { id: "inventor", icon: Lightbulb, ar: "مساعد المخترع", en: "Inventor Assistant", gradient: "from-yellow-500 to-amber-600", ar_desc: "تقييم الفكرة، جدوى، براءة اختراع، استثمار", en_desc: "Idea evaluation, feasibility, patent, investment", systemPrompt: "أنت مستشار ذكي متخصص في الابتكار والاختراع. تساعد في تقييم الأفكار الابتكارية، إعداد دراسات الجدوى الأولية، تحليل السوق، مسار تسجيل براءات الاختراع، وإعداد ملفات الاستثمار. قدم تحليلات موضوعية وعملية." },
  { id: "reports", icon: BarChart2, ar: "التحليلات الذكية", en: "Smart Analytics", gradient: "from-emerald-500 to-green-600", ar_desc: "تقارير أداء، KPI، توقعات ذكية", en_desc: "Performance reports, KPIs, smart forecasts", systemPrompt: "أنت محلل بيانات ذكي متخصص في تحليل بيانات المنظمات البحثية. تساعد في إعداد تقارير الأداء، تحليل مؤشرات KPI، وتقديم توقعات مبنية على البيانات لمنصة BRAINS البحرينية." },
  { id: "content", icon: FileText, ar: "إنشاء المحتوى", en: "Content Creator", gradient: "from-indigo-500 to-blue-600", ar_desc: "أخبار، إعلانات، شهادات، تقارير، مراسلات", en_desc: "News, announcements, certificates, reports", systemPrompt: "أنت متخصص في كتابة المحتوى الرقمي والمؤسسي. تساعد في كتابة الأخبار، الإعلانات، رسائل الشكر، شهادات المشاركة، والتقارير باللغتين. اجعل المحتوى احترافياً وجذاباً." },
  { id: "admin", icon: Settings, ar: "المساعد الإداري", en: "Admin Assistant", gradient: "from-gray-500 to-slate-600", ar_desc: "محاضر، قرارات، جداول، مراسلات رسمية", en_desc: "Minutes, decisions, schedules, official correspondence", systemPrompt: "أنت مساعد إداري ذكي لمنصة BRAINS. تساعد في تنظيم الاجتماعات، كتابة المحاضر والقرارات الإدارية، وإعداد المراسلات الرسمية بأسلوب مؤسسي احترافي." },
];

const QUICK_PROMPTS: Record<string, { ar: string; en: string }[]> = {
  researcher: [
    { ar: "اكتب لي خطة بحثية متكاملة في موضوع الذكاء الاصطناعي في التعليم", en: "Write a complete research plan on AI in education" },
    { ar: "راجع هذا الملخص البحثي واقترح تحسينات: [أدخل الملخص هنا]", en: "Review this abstract and suggest improvements: [paste abstract here]" },
    { ar: "اقترح مجلات علمية عالمية مناسبة للنشر في مجال الذكاء الاصطناعي", en: "Suggest international journals for AI research publication" },
    { ar: "نسق هذه المراجع وفق معيار APA السابع: [أدخل المراجع هنا]", en: "Format these references in APA 7th edition: [paste references]" },
  ],
  editor: [
    { ar: "حسّن أسلوب الكتابة الأكاديمية في هذا النص: [أدخل النص هنا]", en: "Improve the academic writing style of this text: [paste text]" },
    { ar: "ابحث عن الأخطاء اللغوية وقدم تصحيحات مفصلة للنص التالي:", en: "Find language errors and provide corrections for this text:" },
    { ar: "حوّل هذه الفقرة من الأسلوب العادي إلى أسلوب علمي أكاديمي:", en: "Convert this paragraph from informal to academic scientific style:" },
    { ar: "قيّم قوة الحجج والأدلة في هذا النص البحثي:", en: "Evaluate the strength of arguments and evidence in this research text:" },
  ],
  compare: [
    { ar: "قارن بين البحث الأول [الموضوع] والبحث الثاني [الموضوع] من حيث المنهجية والنتائج", en: "Compare research 1 [topic] and research 2 [topic] regarding methodology and results" },
    { ar: "حدد الفجوات البحثية في مجال [أدخل المجال] بناءً على الدراسات السابقة", en: "Identify research gaps in [field] based on previous studies" },
    { ar: "ما أوجه التشابه والاختلاف بين هذين البحثين: [الأول] و [الثاني]؟", en: "What are similarities and differences between these two research papers?" },
    { ar: "حلل كيف يكمل بحثي الدراسات السابقة في موضوع [أدخل الموضوع]", en: "Analyze how my research complements previous studies on [topic]" },
  ],
  proposal: [
    { ar: "أنشئ مقترحاً بحثياً كاملاً لموضوع: تطبيق تقنية Blockchain في التعليم", en: "Create a full research proposal on: Blockchain in Education" },
    { ar: "اكتب أهدافاً بحثية قابلة للقياس (SMART) لموضوع: [أدخل الموضوع]", en: "Write SMART measurable objectives for topic: [your topic]" },
    { ar: "صمم منهجية بحثية متكاملة تجمع النهج الكمي والنوعي لدراسة:", en: "Design a mixed-methods research methodology for studying:" },
    { ar: "أعد ميزانية تقديرية تفصيلية لمشروع بحثي مدته 18 شهراً", en: "Prepare a detailed budget estimate for an 18-month research project" },
  ],
  reviewer: [
    { ar: "اقترح معايير اختيار المحكمين المثاليين لبحث في مجال الذكاء الاصطناعي الطبي", en: "Suggest criteria for ideal reviewers for medical AI research" },
    { ar: "ما التخصصات المطلوبة لتحكيم بحث في موضوع: [أدخل الموضوع]؟", en: "What specializations are needed to review research on: [topic]?" },
    { ar: "أنشئ نموذج تقييم تحكيمي شامل ومعياري لبحث علمي", en: "Create a comprehensive standardized peer review evaluation form" },
    { ar: "كيف أتجنب تعارض المصالح عند اختيار المحكمين لبحثي في [المجال]؟", en: "How to avoid conflicts of interest when selecting reviewers for research in [field]?" },
  ],
  inventor: [
    { ar: "قيّم فكرة اختراع: جهاز طبي ذكي يرصد المؤشرات الحيوية عن بُعد", en: "Evaluate invention idea: smart medical device for remote vital signs monitoring" },
    { ar: "ما الخطوات الكاملة لتسجيل براءة اختراع في مملكة البحرين؟", en: "What are the complete steps to register a patent in Bahrain?" },
    { ar: "أعد دراسة جدوى مبدئية لاختراع [وصف الاختراع]", en: "Prepare a preliminary feasibility study for invention [description]" },
    { ar: "كيف أجد مستثمرين مناسبين لاختراعي في مجال [التكنولوجيا]؟", en: "How to find suitable investors for my invention in [technology] field?" },
  ],
  reports: [
    { ar: "حلل أداء الجمعية وقدم تقريراً تنفيذياً شاملاً مع توصيات", en: "Analyze society performance and provide comprehensive executive report with recommendations" },
    { ar: "ما مؤشرات KPI الأساسية التي يجب قياسها في جمعية بحثية؟", en: "What essential KPIs should be measured in a research society?" },
    { ar: "توقع نمو العضويات للسنة القادمة بناءً على الاتجاهات الحالية", en: "Forecast membership growth for next year based on current trends" },
    { ar: "أنشئ مقاييس أداء مقارنة بين الفصول الأربعة", en: "Create comparative performance metrics between four quarters" },
  ],
  content: [
    { ar: "صغ خبرًا عن مبادرة معتمدة: [أدخل المعلومات المؤكدة]", en: "Draft news about an approved initiative: [insert verified details]" },
    { ar: "أعد نص شهادة لفعالية معتمدة: [أدخل اسم الفعالية]", en: "Draft a certificate for an approved event: [insert the event name]" },
    { ar: "أعد مسودة إعلان لبرنامج جائزة: [أدخل التفاصيل المعتمدة]", en: "Draft an award announcement: [insert approved details]" },
    { ar: "أنشئ رسالة ترحيب دافئة وبروتوكولية للأعضاء الجدد في الجمعية", en: "Create warm yet formal welcome message for new society members" },
  ],
  admin: [
    { ar: "اكتب محضر اجتماع اللجنة العلمية بشكل رسمي ومفصل", en: "Write formal detailed scientific committee meeting minutes" },
    { ar: "أعد قراراً إدارياً رسمياً بتشكيل لجنة جديدة للتحكيم العلمي", en: "Prepare formal administrative decision to form new peer review committee" },
    { ar: "أنشئ جدول أعمال شاملاً للاجتماع السنوي العام للجمعية", en: "Create comprehensive agenda for the society's annual general meeting" },
    { ar: "اكتب خطاباً رسمياً بروتوكولياً موجهاً لوزارة التعليم العالي", en: "Write formal protocol letter addressed to the Ministry of Higher Education" },
  ],
};

// ── Research Editor Tool State ─────────────────────────────────────────────────
interface EditorSession {
  text: string;
  suggestions: { type: string; original: string; suggestion: string; explanation: string }[];
  analyzed: boolean;
}

export default function AICenter() {
  const { t, language, currentUser } = useApp();
  const [selectedService, setSelectedService] = useState("researcher");
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [totalUsage, setTotalUsage] = useState(() => Number(localStorage.getItem("brains_ai_usage") || "0"));
  const [activeView, setActiveView] = useState<"chat" | "editor" | "compare" | "proposal">("chat");
  const [editorText, setEditorText] = useState("");
  const [editorAnalysis, setEditorAnalysis] = useState<string>("");
  const [editorLoading, setEditorLoading] = useState(false);
  const [compareText1, setCompareText1] = useState("");
  const [compareText2, setCompareText2] = useState("");
  const [compareResult, setCompareResult] = useState("");
  const [compareLoading, setCompareLoading] = useState(false);
  const [proposalTopic, setProposalTopic] = useState("");
  const [proposalResult, setProposalResult] = useState("");
  const [proposalLoading, setProposalLoading] = useState(false);
  const [reviewerField, setReviewerField] = useState("");
  const [reviewerKeywords, setReviewerKeywords] = useState("");
  const [reviewerResult, setReviewerResult] = useState("");
  const [reviewerLoading, setReviewerLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const service = AI_SERVICES.find(s => s.id === selectedService)!;

  // Determine active view based on service
  useEffect(() => {
    if (selectedService === "editor") setActiveView("editor");
    else if (selectedService === "compare") setActiveView("compare");
    else if (selectedService === "proposal") setActiveView("proposal");
    else if (selectedService === "reviewer") setActiveView("proposal");
    else setActiveView("chat");
  }, [selectedService]);

  useEffect(() => {
    setMessages([{
      id: "welcome",
      role: "assistant",
      content: language === "ar"
        ? `مرحباً ${currentUser?.fullNameAr || ""}! 🌟\n\nأنا المساعد الذكي لمنصة BRAINS، مدعوم بـ **Gemini 3 Flash**.\n\nاخترت: **${service.ar}** — ${service.ar_desc}\n\nكيف يمكنني مساعدتك اليوم؟`
        : `Hello ${currentUser?.fullNameEn || ""}! 🌟\n\nI'm the BRAINS AI Assistant powered by **Gemini 3 Flash**.\n\nYou selected: **${service.en}** — ${service.en_desc}\n\nHow can I help you today?`,
      timestamp: new Date(),
      tool: selectedService,
    }]);
  }, [selectedService, language]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  const callAI = async (systemPrompt: string, userMessage: string, history?: Message[]) => {
    const conversationHistory = (history || [])
      .filter(m => m.id !== "welcome")
      .slice(-8)
      .map(m => ({ role: m.role as "user" | "assistant", content: m.content }));

    const { data, error } = await supabase.functions.invoke("brains-ai-chat", {
      body: {
        messages: [
          { role: "system", content: systemPrompt + " لا تختلق أسماء أو تواريخ أو إحصاءات تخص الجمعية. استخدم فقط المعلومات المؤكدة التي يقدمها المستخدم، وبيّن أن المسودات تحتاج مراجعة واعتمادًا قبل النشر." },
          ...conversationHistory,
          { role: "user", content: userMessage },
        ],
        model: "google/gemini-3-flash-preview",
        language,
      },
    });

    if (error) {
      let errorMsg = error.message;
      if (error instanceof FunctionsHttpError) {
        try { errorMsg = await error.context?.text() || error.message; } catch {}
      }
      throw new Error(errorMsg);
    }

    const newCount = totalUsage + 1;
    setTotalUsage(newCount);
    localStorage.setItem("brains_ai_usage", String(newCount));
    return data?.content || "";
  };

  const sendMessage = async (messageText?: string) => {
    const userInput = messageText || input;
    if (!userInput.trim() || isLoading) return;
    const userMsg: Message = { id: Date.now().toString(), role: "user", content: userInput, timestamp: new Date() };
    setMessages(prev => [...prev, userMsg]);
    setInput("");
    setIsLoading(true);
    try {
      const content = await callAI(service.systemPrompt, userInput, messages);
      setMessages(prev => [...prev, { id: (Date.now() + 1).toString(), role: "assistant", content, timestamp: new Date(), tool: selectedService }]);
    } catch (err: any) {
      setMessages(prev => [...prev, { id: (Date.now() + 1).toString(), role: "assistant", content: language === "ar" ? `عذراً، حدث خطأ: ${err.message}` : `Sorry, an error occurred: ${err.message}`, timestamp: new Date() }]);
    } finally {
      setIsLoading(false);
    }
  };

  const analyzeText = async () => {
    if (!editorText.trim() || editorLoading) return;
    setEditorLoading(true);
    setEditorAnalysis("");
    try {
      const prompt = language === "ar"
        ? `حلّل النص التالي وقدم اقتراحات تحسين مفصلة ومنظمة:\n\n${editorText}\n\nالمطلوب:\n1. **تقييم الأسلوب الأكاديمي** (نقاط القوة والضعف)\n2. **الأخطاء اللغوية والنحوية** (مع التصحيح)\n3. **البنية والتنظيم** (منطق الأفكار وترابطها)\n4. **الوضوح والدقة العلمية** (المصطلحات والتعريفات)\n5. **اقتراحات للتحسين** (3-5 توصيات محددة)\n6. **النص المحسّن** (فقرة نموذجية أو إعادة صياغة مقترحة)`
        : `Analyze this text and provide detailed improvement suggestions:\n\n${editorText}\n\nRequired:\n1. **Academic style assessment** (strengths and weaknesses)\n2. **Language and grammar errors** (with corrections)\n3. **Structure and organization** (logic and coherence)\n4. **Clarity and scientific precision** (terminology)\n5. **Improvement suggestions** (3-5 specific recommendations)\n6. **Improved text** (sample paragraph or suggested rewrite)`;
      const result = await callAI(service.systemPrompt, prompt);
      setEditorAnalysis(result);
    } catch (err: any) {
      setEditorAnalysis(language === "ar" ? `خطأ: ${err.message}` : `Error: ${err.message}`);
    } finally {
      setEditorLoading(false);
    }
  };

  const compareResearches = async () => {
    if (!compareText1.trim() || !compareText2.trim() || compareLoading) return;
    setCompareLoading(true);
    setCompareResult("");
    try {
      const prompt = language === "ar"
        ? `قارن بين البحثين التاليين بشكل معمق وشامل:\n\n**البحث الأول:**\n${compareText1}\n\n**البحث الثاني:**\n${compareText2}\n\nالمطلوب:\n1. **ملخص كل بحث**\n2. **أوجه التشابه** (المنهجية، الأهداف، النتائج)\n3. **أوجه الاختلاف** (الأسلوب، التركيز، القيود)\n4. **الفجوات البحثية** التي يمكن استغلالها\n5. **أيهما أقوى؟** وما أسباب ذلك؟\n6. **توصيات** للباحث بناءً على المقارنة`
        : `Deeply compare these two research papers:\n\n**Paper 1:**\n${compareText1}\n\n**Paper 2:**\n${compareText2}\n\nRequired:\n1. **Summary of each paper**\n2. **Similarities** (methodology, objectives, results)\n3. **Differences** (approach, focus, limitations)\n4. **Research gaps** that can be exploited\n5. **Which is stronger?** And why?\n6. **Recommendations** for the researcher`;
      const compareService = AI_SERVICES.find(s => s.id === "compare")!;
      const result = await callAI(compareService.systemPrompt, prompt);
      setCompareResult(result);
    } catch (err: any) {
      setCompareResult(language === "ar" ? `خطأ: ${err.message}` : `Error: ${err.message}`);
    } finally {
      setCompareLoading(false);
    }
  };

  const generateProposal = async () => {
    if (!proposalTopic.trim() || proposalLoading) return;
    setProposalLoading(true);
    setProposalResult("");
    try {
      const proposalService = AI_SERVICES.find(s => s.id === "proposal")!;
      const prompt = language === "ar"
        ? `أنشئ مقترحاً بحثياً كاملاً ومفصلاً لموضوع: "${proposalTopic}"`
        : `Create a complete detailed research proposal for: "${proposalTopic}"`;
      const result = await callAI(proposalService.systemPrompt, prompt);
      setProposalResult(result);
    } catch (err: any) {
      setProposalResult(language === "ar" ? `خطأ: ${err.message}` : `Error: ${err.message}`);
    } finally {
      setProposalLoading(false);
    }
  };

  const suggestReviewers = async () => {
    if (!reviewerField.trim() || reviewerLoading) return;
    setReviewerLoading(true);
    setReviewerResult("");
    try {
      const reviewerService = AI_SERVICES.find(s => s.id === "reviewer")!;
      // Get existing researchers from localStorage
      const members = checked(await supabase.from('cms_public_members').select('name_ar,membership_type,public_bio')) || [];
      const researcherMembers = members.filter(m => m.membership_type === 'researcher' || m.public_bio).slice(0, 10).map(m => `${m.name_ar} - ${m.public_bio || ''}`).join('\n');
      const prompt = language === "ar"
        ? `اقترح محكمين مناسبين لبحث في مجال: "${reviewerField}" والكلمات المفتاحية: "${reviewerKeywords}".\n\nأعضاء الدليل العام الموافقون على النشر:\n${researcherMembers || "لا يوجد"}\n\nالمطلوب: قائمة معايير الاختيار + خصائص المحكم المثالي + نموذج رسالة التحكيم`
        : `Suggest suitable reviewers for research in field: "${reviewerField}", keywords: "${reviewerKeywords}".\n\nPublic directory members who consented to publication:\n${researcherMembers || "None"}\n\nRequired: Selection criteria + ideal reviewer profile + reviewer invitation template`;
      const result = await callAI(reviewerService.systemPrompt, prompt);
      setReviewerResult(result);
    } catch (err: any) {
      setReviewerResult(language === "ar" ? `خطأ: ${err.message}` : `Error: ${err.message}`);
    } finally {
      setReviewerLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); }
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const clearChat = () => {
    setMessages([{ id: "welcome", role: "assistant", content: language === "ar" ? "تم مسح المحادثة. كيف يمكنني مساعدتك؟" : "Chat cleared. How can I help you?", timestamp: new Date() }]);
  };

  const ToolResultBox = ({ content, id, loading }: { content: string; id: string; loading: boolean }) => (
    <div className="relative mt-4 rounded-2xl border border-border bg-muted/30 p-5">
      {loading ? (
        <div className="flex items-center gap-3 py-8 justify-center text-muted-foreground">
          <Loader2 className="w-6 h-6 animate-spin text-primary" />
          <span className="text-sm">{t("الذكاء الاصطناعي يحلل...", "AI is analyzing...")}</span>
        </div>
      ) : content ? (
        <>
          <button onClick={() => copyToClipboard(content, id)}
                  className="absolute top-3 end-3 p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-primary transition-all">
            {copiedId === id ? <Check className="w-4 h-4 text-emerald-500" /> : <Clipboard className="w-4 h-4" />}
          </button>
          <div className="text-sm text-foreground leading-relaxed whitespace-pre-wrap pe-8">{content}</div>
        </>
      ) : (
        <p className="text-center text-muted-foreground text-sm py-8">
          {t("النتيجة ستظهر هنا...", "Results will appear here...")}
        </p>
      )}
    </div>
  );

  return (
    <div className="space-y-4 animate-slide-in">
      <div className="page-header">
        <h1 className="section-title flex items-center gap-2">
          <Sparkles className="w-6 h-6 text-primary" />
          {t("مركز الذكاء الاصطناعي المتقدم", "Advanced AI Center")}
        </h1>
        <p className="section-subtitle">
          {t("أدوات ذكية متخصصة مدعومة بـ Gemini 3 Flash: محرر أبحاث ذكي، مقارنة، مقترحات، اقتراح محكمين", "Specialized AI tools powered by Gemini 3 Flash: smart editor, comparison, proposals, reviewer suggestion")}
        </p>
      </div>

      {/* Services Grid */}
      <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-9 gap-2">
        {AI_SERVICES.map(svc => (
          <button key={svc.id} onClick={() => setSelectedService(svc.id)}
                  className={`p-3 rounded-2xl border text-center transition-all ${selectedService === svc.id ? "border-primary shadow-lg shadow-primary/10" : "border-border bg-card hover:bg-muted hover:border-primary/30"}`}
                  style={selectedService === svc.id ? { background: `linear-gradient(135deg, ${svc.gradient.replace("from-", "").replace(" to-", ", ").split(", ").map(c => `var(--tw-${c}-500, #888)`).join(", ")})`, opacity: 1 } : {}}>
            <svc.icon className={`w-5 h-5 mx-auto mb-1 ${selectedService === svc.id ? "text-white" : "text-muted-foreground"}`} />
            <p className={`text-[10px] font-semibold leading-tight ${selectedService === svc.id ? "text-white" : "text-foreground"}`}>
              {t(svc.ar, svc.en)}
            </p>
          </button>
        ))}
      </div>

      {/* Active Service Badge */}
      <div className={`flex items-center gap-3 p-3 rounded-2xl bg-gradient-to-r ${service.gradient} text-white`}>
        <service.icon className="w-5 h-5 shrink-0" />
        <div>
          <p className="text-sm font-bold">{t(service.ar, service.en)}</p>
          <p className="text-xs opacity-80">{t(service.ar_desc, service.en_desc)}</p>
        </div>
        <div className="ms-auto flex items-center gap-1.5 text-xs">
          <div className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
          <span>Gemini 3 Flash</span>
        </div>
      </div>

      {/* ── SMART RESEARCH EDITOR ─────────────────────── */}
      {activeView === "editor" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="rounded-2xl border border-border bg-card p-5">
            <h3 className="font-semibold text-foreground mb-3 flex items-center gap-2">
              <PenTool className="w-4 h-4 text-primary" />{t("أدخل النص للتحليل", "Enter Text for Analysis")}
            </h3>
            <textarea
              value={editorText}
              onChange={e => setEditorText(e.target.value)}
              placeholder={t("الصق نص بحثك هنا للحصول على اقتراحات تحسين فورية وشاملة...\n\nيمكن أن يكون مقدمة، ملخصاً، فقرة، أو أي جزء من ورقتك البحثية.", "Paste your research text here for instant comprehensive improvement suggestions...\n\nThis can be an introduction, abstract, paragraph, or any part of your paper.")}
              className="form-input resize-none text-sm w-full"
              rows={14}
              dir={language === "ar" ? "rtl" : "ltr"}
            />
            <div className="flex items-center justify-between mt-3">
              <p className="text-xs text-muted-foreground">{editorText.length} {t("حرف", "chars")} | {editorText.split(/\s+/).filter(Boolean).length} {t("كلمة", "words")}</p>
              <button onClick={analyzeText} disabled={!editorText.trim() || editorLoading}
                      className="btn-primary text-sm py-2.5 gap-2">
                {editorLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Brain className="w-4 h-4" />}
                {t("تحليل وتحسين بالذكاء الاصطناعي", "Analyze & Improve with AI")}
              </button>
            </div>
          </div>
          <div className="rounded-2xl border border-border bg-card p-5 flex flex-col">
            <h3 className="font-semibold text-foreground mb-3 flex items-center gap-2">
              <Star className="w-4 h-4 text-amber-500" />{t("اقتراحات التحسين الذكية", "Smart Improvement Suggestions")}
            </h3>
            <div className="flex-1 overflow-y-auto">
              <ToolResultBox content={editorAnalysis} id="editor" loading={editorLoading} />
            </div>
          </div>
        </div>
      )}

      {/* ── RESEARCH COMPARISON ─────────────────────────── */}
      {activeView === "compare" && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {[
              { label: t("البحث الأول", "Research Paper 1"), value: compareText1, onChange: (v: string) => setCompareText1(v), placeholder: t("الصق ملخص أو محتوى البحث الأول هنا...", "Paste the abstract or content of the first research paper here...") },
              { label: t("البحث الثاني", "Research Paper 2"), value: compareText2, onChange: (v: string) => setCompareText2(v), placeholder: t("الصق ملخص أو محتوى البحث الثاني هنا...", "Paste the abstract or content of the second research paper here...") },
            ].map((field, i) => (
              <div key={i} className="rounded-2xl border border-border bg-card p-4">
                <h4 className="font-semibold text-foreground text-sm mb-2">{field.label}</h4>
                <textarea value={field.value} onChange={e => field.onChange(e.target.value)} placeholder={field.placeholder} className="form-input resize-none text-sm w-full" rows={10} dir={language === "ar" ? "rtl" : "ltr"} />
              </div>
            ))}
          </div>
          <div className="text-center">
            <button onClick={compareResearches} disabled={!compareText1.trim() || !compareText2.trim() || compareLoading}
                    className="btn-primary py-3 px-8 gap-2 text-base">
              {compareLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <GitCompare className="w-5 h-5" />}
              {t("مقارنة ذكية بالذكاء الاصطناعي", "Smart AI Comparison")}
            </button>
          </div>
          {(compareResult || compareLoading) && (
            <div className="rounded-2xl border border-border bg-card p-5">
              <h4 className="font-semibold text-foreground mb-3 flex items-center gap-2">
                <GitCompare className="w-4 h-4 text-primary" />{t("نتائج المقارنة", "Comparison Results")}
              </h4>
              <ToolResultBox content={compareResult} id="compare" loading={compareLoading} />
            </div>
          )}
        </div>
      )}

      {/* ── RESEARCH PROPOSAL GENERATOR ──────────────────── */}
      {activeView === "proposal" && selectedService === "proposal" && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-border bg-card p-5">
            <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
              <FlaskConical className="w-4 h-4 text-primary" />{t("مولّد المقترحات البحثية", "Research Proposal Generator")}
            </h3>
            <div>
              <label className="block text-sm font-semibold text-foreground mb-2">{t("موضوع البحث أو الفكرة المقترحة", "Research Topic or Proposed Idea")} *</label>
              <textarea value={proposalTopic} onChange={e => setProposalTopic(e.target.value)} placeholder={t("مثال: تأثير الذكاء الاصطناعي على جودة التعليم العالي في مملكة البحرين\n\nكلما كانت الفكرة أكثر تفصيلاً، كان المقترح أكثر دقة وشمولاً.", "Example: Impact of AI on higher education quality in Bahrain\n\nThe more detailed your idea, the more accurate and comprehensive the proposal.")} className="form-input resize-none text-sm w-full" rows={5} dir={language === "ar" ? "rtl" : "ltr"} />
            </div>
            <button onClick={generateProposal} disabled={!proposalTopic.trim() || proposalLoading} className="btn-primary mt-4 py-3 px-6 gap-2">
              {proposalLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <FlaskConical className="w-5 h-5" />}
              {t("توليد المقترح البحثي الكامل", "Generate Complete Research Proposal")}
            </button>
          </div>
          {(proposalResult || proposalLoading) && (
            <div className="rounded-2xl border border-border bg-card p-5">
              <h4 className="font-semibold text-foreground mb-3">{t("المقترح البحثي المولّد", "Generated Research Proposal")}</h4>
              <ToolResultBox content={proposalResult} id="proposal" loading={proposalLoading} />
            </div>
          )}
        </div>
      )}

      {/* ── REVIEWER SUGGESTION ───────────────────────────── */}
      {activeView === "proposal" && selectedService === "reviewer" && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-border bg-card p-5">
            <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
              <UserCheck className="w-4 h-4 text-primary" />{t("اقتراح المحكمين المناسبين", "Suggest Suitable Reviewers")}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-foreground mb-2">{t("مجال البحث", "Research Field")} *</label>
                <input type="text" value={reviewerField} onChange={e => setReviewerField(e.target.value)} placeholder={t("مثال: تعلم الآلة وتحليل البيانات", "Example: Machine learning and data analysis")} className="form-input" dir={language === "ar" ? "rtl" : "ltr"} />
              </div>
              <div>
                <label className="block text-sm font-semibold text-foreground mb-2">{t("الكلمات المفتاحية", "Keywords")}</label>
                <input type="text" value={reviewerKeywords} onChange={e => setReviewerKeywords(e.target.value)} placeholder={t("مثال: deep learning, NLP, neural networks", "Example: deep learning, NLP, neural networks")} className="form-input" dir="ltr" />
              </div>
            </div>
            <button onClick={suggestReviewers} disabled={!reviewerField.trim() || reviewerLoading} className="btn-primary mt-4 py-3 px-6 gap-2">
              {reviewerLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <UserCheck className="w-5 h-5" />}
              {t("اقتراح المحكمين بالذكاء الاصطناعي", "AI-Powered Reviewer Suggestion")}
            </button>
          </div>
          {(reviewerResult || reviewerLoading) && (
            <div className="rounded-2xl border border-border bg-card p-5">
              <h4 className="font-semibold text-foreground mb-3">{t("نتائج اقتراح المحكمين", "Reviewer Suggestion Results")}</h4>
              <ToolResultBox content={reviewerResult} id="reviewer" loading={reviewerLoading} />
            </div>
          )}
        </div>
      )}

      {/* ── CHAT INTERFACE ────────────────────────────────── */}
      {activeView === "chat" && (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4" style={{ height: "calc(100vh - 400px)", minHeight: "420px" }}>
          {/* Sidebar */}
          <div className="hidden lg:flex flex-col rounded-2xl border border-border bg-card p-4 gap-4">
            <div className="flex-1 overflow-y-auto space-y-2">
              <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wide">{t("أسئلة سريعة", "Quick Prompts")}</p>
              {(QUICK_PROMPTS[selectedService] || QUICK_PROMPTS.researcher).map(q => (
                <button key={q.en} onClick={() => setInput(t(q.ar, q.en))}
                        className="w-full text-start text-[11px] p-2.5 rounded-xl border border-border hover:bg-primary/5 hover:border-primary/30 transition-all text-muted-foreground hover:text-foreground leading-snug">
                  {t(q.ar, q.en)}
                </button>
              ))}
            </div>
            <div className="pt-3 border-t border-border space-y-1.5">
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <Zap className="w-3.5 h-3.5 text-amber-500" />
                <span>{totalUsage} {t("استخدام في هذا المتصفح", "uses in this browser")}</span>
              </div>
              <div className="flex items-center gap-1.5 text-xs text-emerald-500">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <span>{t("Gemini 3 Flash — الاتصال عند الطلب", "Gemini 3 Flash — connects on request")}</span>
              </div>
            </div>
          </div>

          {/* Chat */}
          <div className="lg:col-span-3 rounded-2xl border border-border bg-card flex flex-col overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 border-b border-border">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg gradient-primary flex items-center justify-center">
                  <Bot className="w-3.5 h-3.5 text-white" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-foreground">BRAINS AI — {t(service.ar, service.en)}</p>
                  <p className="text-[10px] text-emerald-500">{t("إجابات من الخادم عند الطلب", "Server responses on request")}</p>
                </div>
              </div>
              <button onClick={clearChat} className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground">
                <RefreshCw className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.map(msg => (
                <div key={msg.id} className={`flex items-start gap-2.5 group ${msg.role === "user" ? "flex-row-reverse" : ""}`}>
                  <div className={`w-7 h-7 rounded-lg shrink-0 flex items-center justify-center ${msg.role === "assistant" ? "gradient-primary text-white" : "bg-muted"}`}>
                    {msg.role === "assistant" ? <Bot className="w-3.5 h-3.5" /> : <User className="w-3.5 h-3.5 text-muted-foreground" />}
                  </div>
                  <div className={`max-w-[80%] relative ${msg.role === "user" ? "items-end" : "items-start"}`}>
                    <div className={`rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${msg.role === "user" ? "bg-primary text-white" : "bg-muted/60 text-foreground border border-border/50"}`}>
                      {msg.content}
                      <p className="text-[10px] mt-1.5 opacity-50">{msg.timestamp.toLocaleTimeString(language === "ar" ? "ar" : "en", { hour: "2-digit", minute: "2-digit" })}</p>
                    </div>
                    {msg.role === "assistant" && (
                      <button onClick={() => copyToClipboard(msg.content, msg.id)}
                              className="absolute -bottom-5 start-2 p-1 rounded-md text-muted-foreground hover:text-foreground opacity-0 group-hover:opacity-100 transition-opacity bg-card border border-border">
                        {copiedId === msg.id ? <Check className="w-2.5 h-2.5 text-emerald-500" /> : <Copy className="w-2.5 h-2.5" />}
                      </button>
                    )}
                  </div>
                </div>
              ))}
              {isLoading && (
                <div className="flex items-start gap-2.5">
                  <div className="w-7 h-7 rounded-lg gradient-primary flex items-center justify-center">
                    <Bot className="w-3.5 h-3.5 text-white" />
                  </div>
                  <div className="bg-muted/60 border border-border/50 rounded-2xl px-4 py-3">
                    <div className="flex gap-1.5 items-center">
                      {[0, 0.15, 0.3].map(d => <div key={d} className="w-2 h-2 rounded-full bg-primary animate-bounce" style={{ animationDelay: `${d}s` }} />)}
                      <span className="text-xs text-muted-foreground ms-2">{t("يفكر...", "Thinking...")}</span>
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            <div className="border-t border-border p-3">
              <div className="flex items-end gap-2">
                <textarea value={input} onChange={e => setInput(e.target.value)} onKeyDown={handleKeyDown}
                          placeholder={t(`اسألني عن ${service.ar}...`, `Ask me about ${service.en}...`)} rows={2}
                          className="form-input flex-1 resize-none text-sm py-2.5" dir={language === "ar" ? "rtl" : "ltr"} />
                <button onClick={() => sendMessage()} disabled={!input.trim() || isLoading}
                        className="w-10 h-10 rounded-xl gradient-primary text-white flex items-center justify-center hover:opacity-90 disabled:opacity-40 transition-all shrink-0">
                  {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                </button>
              </div>
              <p className="text-[10px] text-muted-foreground mt-1.5 text-center">
                {t("Gemini 3 Flash • Enter للإرسال | Shift+Enter لسطر جديد", "Gemini 3 Flash • Enter to send | Shift+Enter for new line")}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
