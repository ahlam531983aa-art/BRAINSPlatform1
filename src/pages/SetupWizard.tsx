import { useState, useEffect } from "react";
import { Eye, EyeOff, ArrowRight, ArrowLeft, Globe, CheckCircle, LogIn } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useApp } from "@/contexts/AppContext";
import setupBg from "@/assets/setup-bg.jpg";
import brainsLogo from "@/assets/brains-logo.jpeg";

export default function SetupWizard() {
  const { completeSetup, t, language, toggleLanguage, isSetupComplete } = useApp();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    fullNameAr: "",
    fullNameEn: "",
    username: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  // If setup already done OR users already exist → go to login
  useEffect(() => {
    if (isSetupComplete) {
      navigate("/login", { replace: true });
      return;
    }
    // Check if any users were registered (even on a new device/browser)
    const users = localStorage.getItem("brains_users");
    if (users) {
      try {
        const parsed = JSON.parse(users);
        if (Array.isArray(parsed) && parsed.length > 0) {
          // Mark setup complete so this screen never shows again
          localStorage.setItem("brains_setup", "true");
          navigate("/login", { replace: true });
          return;
        }
      } catch {}
    }
    // Also check for any auth_user saved
    const authUser = localStorage.getItem("brains_user");
    if (authUser) {
      localStorage.setItem("brains_setup", "true");
      navigate("/dashboard", { replace: true });
    }
  }, [isSetupComplete, navigate]);

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!form.fullNameAr.trim()) newErrors.fullNameAr = t("مطلوب", "Required");
    if (!form.username.trim()) newErrors.username = t("مطلوب", "Required");
    if (!form.email.includes("@")) newErrors.email = t("بريد إلكتروني غير صحيح", "Invalid email");
    if (form.password.length < 6) newErrors.password = t("6 أحرف على الأقل", "Minimum 6 characters");
    if (form.password !== form.confirmPassword) newErrors.confirmPassword = t("كلمات المرور غير متطابقة", "Passwords don't match");
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    await new Promise(r => setTimeout(r, 800));
    completeSetup({
      fullNameAr: form.fullNameAr,
      fullNameEn: form.fullNameEn || form.fullNameAr,
      username: form.username,
      email: form.email,
      phone: form.phone,
      password: form.password,
    });
    setLoading(false);
    // Auto redirect to dashboard after setup
    navigate("/dashboard", { replace: true });
  };

  const ArrowIcon = language === "ar" ? ArrowLeft : ArrowRight;

  return (
    <div className="min-h-screen flex relative" style={{ background: "linear-gradient(135deg, #060d1e 0%, #0a1628 50%, #061020 100%)" }}>
      {/* Background */}
      <div className="absolute inset-0">
        <img src={setupBg} alt="" className="w-full h-full object-cover opacity-10" />
        <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full opacity-20 animate-pulse"
             style={{ background: "radial-gradient(circle, #1B6CB5 0%, transparent 70%)" }} />
        <div className="absolute bottom-1/4 right-1/4 w-64 h-64 rounded-full opacity-15"
             style={{ background: "radial-gradient(circle, #0694A2 0%, transparent 70%)" }} />
      </div>

      <div className="relative z-10 flex-1 flex items-center justify-center p-6">
        {/* Language Toggle */}
        <div className="absolute top-4 end-4">
          <button onClick={toggleLanguage}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-white/20 text-white text-xs font-semibold hover:bg-white/10 transition-all">
            <Globe className="w-3.5 h-3.5" />
            {language === "ar" ? "EN" : "عربي"}
          </button>
        </div>

        <div className="w-full max-w-lg">
          {/* Header */}
          <div className="text-center mb-8">
            <img src={brainsLogo} alt="BRAINS"
                 className="w-20 h-20 mx-auto rounded-2xl object-contain bg-white p-1.5 shadow-2xl mb-4 animate-float"
                 style={{ boxShadow: "0 0 40px rgba(27,108,181,0.5)" }} />
            <h1 className="text-2xl font-extrabold text-white mb-2"
                style={{ textShadow: "0 0 20px rgba(96,165,250,0.6)" }}>
              {t("مرحباً بك في منصة BRAINS", "Welcome to BRAINS Platform")}
            </h1>
            <p className="text-blue-300 text-sm">
              {t("هذه المرة الأولى لتشغيل المنصة. يرجى إنشاء حساب مالك المنصة لإكمال الإعداد الأولي.", "This is the first time running the platform. Please create the platform owner account to complete initial setup.")}
            </p>
          </div>

          {/* Setup Form */}
          <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-8 shadow-2xl">
            <div className="flex items-center gap-2 mb-6">
              <div className="w-8 h-8 rounded-full gradient-primary flex items-center justify-center text-white text-sm font-bold">1</div>
              <p className="text-white font-semibold text-sm">{t("إنشاء حساب مالك المنصة", "Create Platform Owner Account")}</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-blue-200 mb-1">{t("الاسم بالعربية", "Arabic Name")} *</label>
                  <input dir="rtl" type="text" value={form.fullNameAr} onChange={e => setForm(f => ({ ...f, fullNameAr: e.target.value }))}
                         className={`w-full px-3 py-2.5 rounded-xl border text-white text-sm bg-white/8 placeholder:text-blue-400/50 focus:outline-none focus:ring-2 transition-all ${errors.fullNameAr ? "border-red-500/60 focus:ring-red-500/20" : "border-white/15 focus:border-blue-400 focus:ring-blue-500/20"}`}
                         placeholder="الاسم الكامل" />
                  {errors.fullNameAr && <p className="text-red-400 text-[10px] mt-0.5">{errors.fullNameAr}</p>}
                </div>
                <div>
                  <label className="block text-xs font-semibold text-blue-200 mb-1">{t("الاسم بالإنجليزية", "English Name")}</label>
                  <input dir="ltr" type="text" value={form.fullNameEn} onChange={e => setForm(f => ({ ...f, fullNameEn: e.target.value }))}
                         className="w-full px-3 py-2.5 rounded-xl border border-white/15 bg-white/8 text-white text-sm placeholder:text-blue-400/50 focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-500/20 transition-all"
                         placeholder="Full Name" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-blue-200 mb-1">{t("اسم المستخدم", "Username")} *</label>
                  <input dir="ltr" type="text" value={form.username} onChange={e => setForm(f => ({ ...f, username: e.target.value }))}
                         className={`w-full px-3 py-2.5 rounded-xl border text-white text-sm bg-white/8 placeholder:text-blue-400/50 focus:outline-none focus:ring-2 transition-all ${errors.username ? "border-red-500/60" : "border-white/15 focus:border-blue-400 focus:ring-blue-500/20"}`}
                         placeholder="@username" />
                  {errors.username && <p className="text-red-400 text-[10px] mt-0.5">{errors.username}</p>}
                </div>
                <div>
                  <label className="block text-xs font-semibold text-blue-200 mb-1">{t("رقم الهاتف", "Phone")}</label>
                  <input dir="ltr" type="tel" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
                         className="w-full px-3 py-2.5 rounded-xl border border-white/15 bg-white/8 text-white text-sm placeholder:text-blue-400/50 focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-500/20 transition-all"
                         placeholder="+973 3xxx xxxx" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-blue-200 mb-1">{t("البريد الإلكتروني الرسمي", "Official Email")} *</label>
                <input dir="ltr" type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                       className={`w-full px-3 py-2.5 rounded-xl border text-white text-sm bg-white/8 placeholder:text-blue-400/50 focus:outline-none focus:ring-2 transition-all ${errors.email ? "border-red-500/60" : "border-white/15 focus:border-blue-400 focus:ring-blue-500/20"}`}
                       placeholder="admin@brains.bh" />
                {errors.email && <p className="text-red-400 text-[10px] mt-0.5">{errors.email}</p>}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-blue-200 mb-1">{t("كلمة المرور", "Password")} *</label>
                  <div className="relative">
                    <input dir="ltr" type={showPassword ? "text" : "password"} value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                           className={`w-full px-3 py-2.5 rounded-xl border text-white text-sm bg-white/8 placeholder:text-blue-400/50 focus:outline-none focus:ring-2 transition-all pe-8 ${errors.password ? "border-red-500/60" : "border-white/15 focus:border-blue-400 focus:ring-blue-500/20"}`}
                           placeholder="6+ أحرف" />
                    <button type="button" onClick={() => setShowPassword(!showPassword)}
                            className="absolute inset-y-0 end-2.5 flex items-center text-blue-400">
                      {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                  {errors.password && <p className="text-red-400 text-[10px] mt-0.5">{errors.password}</p>}
                </div>
                <div>
                  <label className="block text-xs font-semibold text-blue-200 mb-1">{t("تأكيد كلمة المرور", "Confirm Password")} *</label>
                  <input dir="ltr" type="password" value={form.confirmPassword} onChange={e => setForm(f => ({ ...f, confirmPassword: e.target.value }))}
                         className={`w-full px-3 py-2.5 rounded-xl border text-white text-sm bg-white/8 placeholder:text-blue-400/50 focus:outline-none focus:ring-2 transition-all ${errors.confirmPassword ? "border-red-500/60" : "border-white/15 focus:border-blue-400 focus:ring-blue-500/20"}`}
                         placeholder="••••••••" />
                  {errors.confirmPassword && <p className="text-red-400 text-[10px] mt-0.5">{errors.confirmPassword}</p>}
                </div>
              </div>

              <button type="submit" disabled={loading}
                      className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl font-bold text-white transition-all disabled:opacity-60 mt-2"
                      style={{ background: "linear-gradient(135deg, #1B6CB5, #0694A2)", boxShadow: loading ? "none" : "0 8px 25px rgba(27,108,181,0.4)" }}>
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    <CheckCircle className="w-4 h-4" />
                    {t("إنشاء الحساب وبدء العمل", "Create Account & Get Started")}
                    <ArrowIcon className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          </div>

          <div className="text-center mt-4 space-y-2">
            <p className="text-blue-500/50 text-xs">
              {t("هذه الإعدادات تُحفظ بشكل آمن • لن تظهر هذه الشاشة مجدداً", "These settings are saved securely • This screen won't appear again")}
            </p>
            <Link to="/login"
                  className="inline-flex items-center gap-1.5 text-blue-400 hover:text-blue-300 text-xs underline underline-offset-2 transition-colors">
              <LogIn className="w-3 h-3" />
              {t("لديك حساب بالفعل؟ تسجيل الدخول", "Already have an account? Sign In")}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
