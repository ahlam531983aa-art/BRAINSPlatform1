import { useState } from "react";
import { Building, Users, Target, Eye, Edit, Check, X, Plus, Trash2, Globe, Phone, Mail, MapPin, Save } from "lucide-react";
import { useApp } from "@/contexts/AppContext";
import brainsLogo from "@/assets/brains-logo.jpeg";

interface AboutSection {
  id: string;
  titleAr: string;
  titleEn: string;
  contentAr: string;
  contentEn: string;
  icon: string;
}

interface BoardMember {
  id: string;
  nameAr: string;
  nameEn: string;
  titleAr: string;
  titleEn: string;
  imageUrl?: string;
}

interface AboutData {
  visionAr: string;
  visionEn: string;
  missionAr: string;
  missionEn: string;
  sections: AboutSection[];
  board: BoardMember[];
  contactPhone: string;
  contactEmail: string;
  contactAddress: string;
  contactWebsite: string;
  foundedYear: string;
  totalMembers: string;
  achievements: string;
}

const DEFAULT_ABOUT: AboutData = {
  visionAr: "أن تكون الجمعية البحرينية للباحثين والمخترعين المرجع الأول والمنصة الرائدة للبحث العلمي والابتكار في مملكة البحرين والمنطقة العربية.",
  visionEn: "To be the premier reference and leading platform for scientific research and innovation in the Kingdom of Bahrain and the Arab region.",
  missionAr: "دعم الباحثين والمخترعين البحرينيين وتمكينهم من تحقيق إنجازاتهم العلمية والابتكارية، من خلال توفير البيئة المناسبة والموارد اللازمة والشراكات الاستراتيجية.",
  missionEn: "To support and empower Bahraini researchers and inventors in achieving their scientific and innovative accomplishments through providing the appropriate environment, necessary resources, and strategic partnerships.",
  sections: [
    { id: "s1", titleAr: "من نحن", titleEn: "Who We Are", contentAr: "الجمعية البحرينية للباحثين والمخترعين (برينز) هي منظمة غير ربحية تأسست بهدف دعم مجتمع البحث العلمي والابتكار في مملكة البحرين. تضم الجمعية نخبة من الباحثين والمخترعين والأكاديميين والمهنيين المتميزين من مختلف التخصصات.", contentEn: "The Bahrain Researchers And Inventors Society (BRAINS) is a non-profit organization established to support the scientific research and innovation community in the Kingdom of Bahrain. The Society brings together distinguished researchers, inventors, academics, and professionals from various disciplines.", icon: "🏛️" },
    { id: "s2", titleAr: "أهدافنا", titleEn: "Our Goals", contentAr: "• تشجيع البحث العلمي والابتكار وتطوير القدرات البحثية\n• ربط الباحثين البحرينيين بالشبكة العلمية الدولية\n• دعم براءات الاختراع وحماية الملكية الفكرية\n• تنظيم المؤتمرات والفعاليات العلمية\n• تقديم المنح والجوائز للمتميزين", contentEn: "• Encourage scientific research and innovation and develop research capabilities\n• Connect Bahraini researchers with the international scientific network\n• Support patents and intellectual property protection\n• Organize conferences and scientific events\n• Provide grants and awards for outstanding individuals", icon: "🎯" },
    { id: "s3", titleAr: "قيمنا", titleEn: "Our Values", contentAr: "• الابتكار: نؤمن بقدرة الإبداع على تغيير العالم\n• النزاهة: نلتزم بأعلى معايير الأمانة العلمية\n• التعاون: نعمل معاً لتحقيق أهداف مشتركة\n• التميز: نسعى دائماً للريادة والتفوق\n• الشمولية: نرحب بجميع المهتمين بالعلم والابتكار", contentEn: "• Innovation: We believe in the power of creativity to change the world\n• Integrity: We adhere to the highest standards of scientific honesty\n• Collaboration: We work together to achieve common goals\n• Excellence: We always strive for leadership and superiority\n• Inclusivity: We welcome all those interested in science and innovation", icon: "💎" },
  ],
  board: [
    { id: "b1", nameAr: "د. سلمى أحمد الدوسري", nameEn: "Dr. Salma A. Al-Dosari", titleAr: "رئيسة الجمعية", titleEn: "Society President", imageUrl: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop&crop=face" },
    { id: "b2", nameAr: "م. خالد محمد الجفيري", nameEn: "Eng. Khalid M. Al-Jafiri", titleAr: "نائب الرئيس", titleEn: "Vice President", imageUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face" },
    { id: "b3", nameAr: "د. فاطمة علي النعيمي", nameEn: "Dr. Fatima A. Al-Naimi", titleAr: "أمينة الجمعية", titleEn: "Secretary General", imageUrl: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=100&h=100&fit=crop&crop=face" },
    { id: "b4", nameAr: "أ.د. محمد يوسف الخاجة", nameEn: "Prof. Mohammed Y. Al-Khaja", titleAr: "أمين الصندوق", titleEn: "Treasurer", imageUrl: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face" },
    { id: "b5", nameAr: "د. سارة أحمد البلوشي", nameEn: "Dr. Sarah A. Al-Balushi", titleAr: "عضو مجلس الإدارة", titleEn: "Board Member", imageUrl: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=100&h=100&fit=crop&crop=face" },
    { id: "b6", nameAr: "م. عمر ناصر الدوسري", nameEn: "Eng. Omar N. Al-Dosari", titleAr: "عضو مجلس الإدارة", titleEn: "Board Member", imageUrl: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=100&h=100&fit=crop&crop=face" },
  ],
  contactPhone: "+973 1700 1234",
  contactEmail: "info@brains.bh",
  contactAddress: "برج الخليج، الطابق 12، المنامة، مملكة البحرين",
  contactWebsite: "www.brains.bh",
  foundedYear: "2018",
  totalMembers: "1,284",
  achievements: "243",
};

function getAboutData(): AboutData {
  const stored = localStorage.getItem("brains_about_data");
  if (stored) return JSON.parse(stored);
  localStorage.setItem("brains_about_data", JSON.stringify(DEFAULT_ABOUT));
  return DEFAULT_ABOUT;
}

function saveAboutData(data: AboutData) {
  localStorage.setItem("brains_about_data", JSON.stringify(data));
  window.dispatchEvent(new Event("brains_data_changed"));
}

function getLiveBoardMembers() {
  const stored = localStorage.getItem("brains_board_members");
  if (stored) {
    const board = JSON.parse(stored);
    return board.filter((m: any) => m.isActive !== false).sort((a: any, b: any) => (a.order || 0) - (b.order || 0)).map((m: any) => ({
      id: m.id,
      nameAr: m.nameAr,
      nameEn: m.nameEn,
      titleAr: m.positionAr || m.titleAr || "",
      titleEn: m.positionEn || m.titleEn || "",
      imageUrl: m.photo || m.imageUrl,
    }));
  }
  return [];
}

export default function AboutUs() {
  const { t, language } = useApp();
  const [data, setData] = useState<AboutData>(getAboutData);
  const [editMode, setEditMode] = useState(false);
  // Sync board members from Settings page
  const liveBoardMembers = getLiveBoardMembers();
  const displayBoard = liveBoardMembers.length > 0 ? liveBoardMembers : (editMode ? editData.board : data.board);
  const [editData, setEditData] = useState<AboutData>({ ...data });
  const [activeSection, setActiveSection] = useState<string | null>(null);
  const [showAddMember, setShowAddMember] = useState(false);
  const [newMember, setNewMember] = useState<Partial<BoardMember>>({ nameAr: "", nameEn: "", titleAr: "", titleEn: "" });
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    setData({ ...editData });
    saveAboutData(editData);
    setEditMode(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const addSection = () => {
    const newSection: AboutSection = {
      id: `s_${Date.now()}`,
      titleAr: t("قسم جديد", "New Section"),
      titleEn: "New Section",
      contentAr: "",
      contentEn: "",
      icon: "📌",
    };
    setEditData(d => ({ ...d, sections: [...d.sections, newSection] }));
  };

  const removeSection = (id: string) => {
    setEditData(d => ({ ...d, sections: d.sections.filter(s => s.id !== id) }));
  };

  const updateSection = (id: string, field: keyof AboutSection, value: string) => {
    setEditData(d => ({
      ...d,
      sections: d.sections.map(s => s.id === id ? { ...s, [field]: value } : s)
    }));
  };

  const addBoardMember = () => {
    if (!newMember.nameAr?.trim()) return;
    const member: BoardMember = {
      id: `b_${Date.now()}`,
      nameAr: newMember.nameAr || "",
      nameEn: newMember.nameEn || "",
      titleAr: newMember.titleAr || "",
      titleEn: newMember.titleEn || "",
      imageUrl: newMember.imageUrl,
    };
    setEditData(d => ({ ...d, board: [...d.board, member] }));
    setNewMember({ nameAr: "", nameEn: "", titleAr: "", titleEn: "" });
    setShowAddMember(false);
  };

  const removeBoardMember = (id: string) => {
    setEditData(d => ({ ...d, board: d.board.filter(m => m.id !== id) }));
  };

  return (
    <div className="space-y-6 animate-slide-in">
      <div className="page-header flex flex-col sm:flex-row sm:items-center gap-4">
        <div>
          <h1 className="section-title flex items-center gap-2">
            <Building className="w-6 h-6 text-primary" />
            {t("من نحن وإدارة المعلومات", "About Us & Content Management")}
          </h1>
          <p className="section-subtitle">{t("إدارة محتوى صفحة من نحن ومعلومات الجمعية ومجلس الإدارة", "Manage about page content, society info and board of directors")}</p>
        </div>
        <div className="flex gap-2 sm:ms-auto">
          {editMode ? (
            <>
              <button onClick={() => { setEditMode(false); setEditData({ ...data }); }} className="btn-outline text-sm py-2 gap-1"><X className="w-4 h-4" />{t("إلغاء", "Cancel")}</button>
              <button onClick={handleSave} className="btn-primary text-sm py-2 gap-1"><Save className="w-4 h-4" />{saved ? t("✅ تم الحفظ!", "✅ Saved!") : t("حفظ التغييرات", "Save Changes")}</button>
            </>
          ) : (
            <button onClick={() => { setEditMode(true); setEditData({ ...data }); }} className="btn-primary gap-2 text-sm py-2">
              <Edit className="w-4 h-4" />{t("تعديل المحتوى", "Edit Content")}
            </button>
          )}
        </div>
      </div>

      {/* Society Identity */}
      <div className="rounded-2xl border border-border bg-card p-6">
        <div className="flex flex-col sm:flex-row items-center gap-6 mb-6">
          <img src={brainsLogo} alt="BRAINS" className="w-20 h-20 rounded-2xl object-contain bg-white p-1 shadow-md" />
          <div>
            <h2 className="text-xl font-bold text-foreground">BRAINS</h2>
            <p className="text-muted-foreground">{t("الجمعية البحرينية للباحثين والمخترعين", "Bahrain Researchers And Inventors Society")}</p>
            <div className="flex flex-wrap gap-3 mt-2">
              {[
                { label: t("تأسست", "Founded"), value: editMode ? editData.foundedYear : data.foundedYear },
                { label: t("أعضاء", "Members"), value: editMode ? editData.totalMembers : data.totalMembers },
                { label: t("اختراعاً", "Inventions"), value: editMode ? editData.achievements : data.achievements },
              ].map(item => (
                <div key={item.label} className="flex items-center gap-1.5 px-3 py-1.5 bg-primary/10 rounded-xl">
                  <span className="text-sm font-bold text-primary">{item.value}</span>
                  <span className="text-xs text-muted-foreground">{item.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Vision & Mission Edit */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="rounded-xl border border-border p-4">
            <div className="flex items-center gap-2 mb-3">
              <Eye className="w-5 h-5 text-blue-500" />
              <h3 className="font-semibold text-foreground">{t("الرؤية", "Vision")}</h3>
            </div>
            {editMode ? (
              <div className="space-y-2">
                <textarea dir="rtl" value={editData.visionAr} onChange={e => setEditData(d => ({ ...d, visionAr: e.target.value }))} className="form-input resize-none h-24 text-sm" placeholder="الرؤية بالعربية" />
                <textarea dir="ltr" value={editData.visionEn} onChange={e => setEditData(d => ({ ...d, visionEn: e.target.value }))} className="form-input resize-none h-24 text-sm" placeholder="Vision in English" />
              </div>
            ) : (
              <p className="text-sm text-muted-foreground leading-relaxed">{language === "ar" ? data.visionAr : data.visionEn}</p>
            )}
          </div>
          <div className="rounded-xl border border-border p-4">
            <div className="flex items-center gap-2 mb-3">
              <Target className="w-5 h-5 text-teal-500" />
              <h3 className="font-semibold text-foreground">{t("الرسالة", "Mission")}</h3>
            </div>
            {editMode ? (
              <div className="space-y-2">
                <textarea dir="rtl" value={editData.missionAr} onChange={e => setEditData(d => ({ ...d, missionAr: e.target.value }))} className="form-input resize-none h-24 text-sm" placeholder="الرسالة بالعربية" />
                <textarea dir="ltr" value={editData.missionEn} onChange={e => setEditData(d => ({ ...d, missionEn: e.target.value }))} className="form-input resize-none h-24 text-sm" placeholder="Mission in English" />
              </div>
            ) : (
              <p className="text-sm text-muted-foreground leading-relaxed">{language === "ar" ? data.missionAr : data.missionEn}</p>
            )}
          </div>
        </div>
      </div>

      {/* Content Sections */}
      <div className="rounded-2xl border border-border bg-card p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-foreground flex items-center gap-2"><Building className="w-5 h-5 text-primary" />{t("أقسام المحتوى", "Content Sections")}</h3>
          {editMode && (
            <button onClick={addSection} className="btn-outline text-sm py-1.5 gap-1"><Plus className="w-3.5 h-3.5" />{t("إضافة قسم", "Add Section")}</button>
          )}
        </div>
        <div className="space-y-4">
          {(editMode ? editData.sections : data.sections).map(section => (
            <div key={section.id} className="rounded-xl border border-border bg-muted/20 overflow-hidden">
              <button onClick={() => setActiveSection(activeSection === section.id ? null : section.id)}
                      className="w-full flex items-center gap-3 p-4 text-start hover:bg-muted/30 transition-colors">
                <span className="text-xl shrink-0">{section.icon}</span>
                <h4 className="font-semibold text-foreground flex-1">{language === "ar" ? section.titleAr : section.titleEn}</h4>
                {editMode && (
                  <button onClick={e => { e.stopPropagation(); removeSection(section.id); }} className="p-1 rounded-lg hover:bg-red-500/10 text-muted-foreground hover:text-red-500">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </button>
              {(activeSection === section.id) && (
                <div className="px-4 pb-4">
                  {editMode ? (
                    <div className="space-y-2">
                      <div className="grid grid-cols-3 gap-2">
                        <input type="text" value={section.icon} onChange={e => updateSection(section.id, "icon", e.target.value)} className="form-input text-sm" placeholder="Emoji" />
                        <input dir="rtl" type="text" value={section.titleAr} onChange={e => updateSection(section.id, "titleAr", e.target.value)} className="form-input text-sm col-span-2" placeholder="العنوان بالعربية" />
                      </div>
                      <input dir="ltr" type="text" value={section.titleEn} onChange={e => updateSection(section.id, "titleEn", e.target.value)} className="form-input text-sm" placeholder="English Title" />
                      <textarea dir="rtl" value={section.contentAr} onChange={e => updateSection(section.id, "contentAr", e.target.value)} className="form-input resize-none h-28 text-sm" placeholder="المحتوى بالعربية" />
                      <textarea dir="ltr" value={section.contentEn} onChange={e => updateSection(section.id, "contentEn", e.target.value)} className="form-input resize-none h-28 text-sm" placeholder="Content in English" />
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-line">{language === "ar" ? section.contentAr : section.contentEn}</p>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Board of Directors */}
      <div className="rounded-2xl border border-border bg-card p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-foreground flex items-center gap-2"><Users className="w-5 h-5 text-primary" />{t("مجلس الإدارة", "Board of Directors")}</h3>
          {editMode && (
            <button onClick={() => setShowAddMember(true)} className="btn-outline text-sm py-1.5 gap-1"><Plus className="w-3.5 h-3.5" />{t("إضافة عضو", "Add Member")}</button>
          )}
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          {(editMode ? editData.board : data.board).map(member => (
            <div key={member.id} className="relative group rounded-2xl border border-border bg-muted/20 p-4 text-center hover:shadow-md transition-all">
              {editMode && (
                <button onClick={() => removeBoardMember(member.id)}
                        className="absolute top-2 end-2 w-6 h-6 rounded-full bg-red-500/10 text-red-500 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <X className="w-3 h-3" />
                </button>
              )}
              {member.imageUrl ? (
                <img src={member.imageUrl} alt={member.nameAr} className="w-16 h-16 rounded-full object-cover mx-auto mb-3 ring-2 ring-primary/20" />
              ) : (
                <div className="w-16 h-16 rounded-full gradient-primary flex items-center justify-center text-white text-xl font-bold mx-auto mb-3">
                  {member.nameAr.charAt(0)}
                </div>
              )}
              <h4 className="font-semibold text-foreground text-sm">{language === "ar" ? member.nameAr : member.nameEn}</h4>
              <p className="text-xs text-primary mt-0.5">{language === "ar" ? member.titleAr : member.titleEn}</p>
            </div>
          ))}
        </div>

        {showAddMember && editMode && (
          <div className="mt-4 p-4 rounded-xl border border-primary/20 bg-primary/5 space-y-3">
            <h4 className="font-semibold text-foreground text-sm">{t("إضافة عضو مجلس إدارة", "Add Board Member")}</h4>
            <div className="grid grid-cols-2 gap-2">
              <input dir="rtl" type="text" value={newMember.nameAr} onChange={e => setNewMember(m => ({ ...m, nameAr: e.target.value }))} className="form-input text-sm" placeholder={t("الاسم بالعربية *", "Arabic Name *")} />
              <input dir="ltr" type="text" value={newMember.nameEn} onChange={e => setNewMember(m => ({ ...m, nameEn: e.target.value }))} className="form-input text-sm" placeholder="English Name" />
              <input dir="rtl" type="text" value={newMember.titleAr} onChange={e => setNewMember(m => ({ ...m, titleAr: e.target.value }))} className="form-input text-sm" placeholder={t("المنصب بالعربية", "Arabic Title")} />
              <input dir="ltr" type="text" value={newMember.titleEn} onChange={e => setNewMember(m => ({ ...m, titleEn: e.target.value }))} className="form-input text-sm" placeholder="English Title" />
              <input dir="ltr" type="url" value={newMember.imageUrl || ""} onChange={e => setNewMember(m => ({ ...m, imageUrl: e.target.value }))} className="form-input text-sm col-span-2" placeholder="Image URL (optional)" />
            </div>
            <div className="flex gap-2">
              <button onClick={() => setShowAddMember(false)} className="btn-outline flex-1 text-sm py-2">{t("إلغاء", "Cancel")}</button>
              <button onClick={addBoardMember} className="btn-primary flex-1 text-sm py-2 gap-1"><Check className="w-3.5 h-3.5" />{t("إضافة", "Add")}</button>
            </div>
          </div>
        )}
      </div>

      {/* Contact Information */}
      <div className="rounded-2xl border border-border bg-card p-5">
        <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2"><Globe className="w-5 h-5 text-primary" />{t("معلومات التواصل", "Contact Information")}</h3>
        {editMode ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[
              { key: "contactPhone", label: t("الهاتف", "Phone"), icon: Phone },
              { key: "contactEmail", label: t("البريد الإلكتروني", "Email"), icon: Mail },
              { key: "contactWebsite", label: t("الموقع الإلكتروني", "Website"), icon: Globe },
              { key: "contactAddress", label: t("العنوان", "Address"), icon: MapPin },
            ].map(field => (
              <div key={field.key}>
                <label className="block text-xs font-semibold text-foreground mb-1 flex items-center gap-1">
                  <field.icon className="w-3 h-3" />{field.label}
                </label>
                <input type="text" value={editData[field.key as keyof AboutData] as string}
                       onChange={e => setEditData(d => ({ ...d, [field.key]: e.target.value }))}
                       className="form-input text-sm" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              { icon: Phone, label: t("الهاتف", "Phone"), value: data.contactPhone },
              { icon: Mail, label: t("البريد الإلكتروني", "Email"), value: data.contactEmail },
              { icon: Globe, label: t("الموقع الإلكتروني", "Website"), value: data.contactWebsite },
              { icon: MapPin, label: t("العنوان", "Address"), value: data.contactAddress },
            ].map(item => (
              <div key={item.label} className="flex items-center gap-3 p-3 rounded-xl border border-border hover:bg-muted/30 transition-colors">
                <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                  <item.icon className="w-4 h-4 text-primary" />
                </div>
                <div>
                  <p className="text-[10px] text-muted-foreground">{item.label}</p>
                  <p className="text-sm font-medium text-foreground">{item.value}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
