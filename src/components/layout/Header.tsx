import { useState, useEffect } from "react";
import { Menu, Sun, Moon, Bell, Download, ChevronDown, LogOut, User, Settings, CreditCard, Crown, Award, Layers, Search } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useApp } from "@/contexts/AppContext";
import brainsLogo from "@/assets/brains-logo.jpeg";
import { STORAGE_KEYS } from "@/constants";
import GlobalSearch from "@/components/GlobalSearch";

interface HeaderProps {
  onMenuToggle: () => void;
}

function getUnreadCount() {
  const manual = JSON.parse(localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS) || "[]");
  const members = JSON.parse(localStorage.getItem(STORAGE_KEYS.MEMBERS_DATA) || "[]");
  const papers = JSON.parse(localStorage.getItem(STORAGE_KEYS.RESEARCHERS_DATA + "_papers") || "[]");
  
  let count = manual.filter((n: any) => !n.isRead).length;
  const pendingMembers = members.filter((m: any) => m.status === "pending").length;
  const pendingReview = papers.filter((p: any) => p.status === "submitted").length;
  if (pendingMembers > 0) count++;
  if (pendingReview > 0) count++;
  return count;
}

function getPendingMembershipCount() {
  const members = JSON.parse(localStorage.getItem(STORAGE_KEYS.MEMBERS_DATA) || "[]");
  return members.filter((m: any) => m.status === "pending").length;
}

function getRecentNotifs() {
  const members = JSON.parse(localStorage.getItem(STORAGE_KEYS.MEMBERS_DATA) || "[]");
  const papers = JSON.parse(localStorage.getItem(STORAGE_KEYS.RESEARCHERS_DATA + "_papers") || "[]");
  const awards = JSON.parse(localStorage.getItem(STORAGE_KEYS.AWARDS_DATA) || "[]");
  const manual = JSON.parse(localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS) || "[]");
  const result: { id: string; ar: string; en: string; unread: boolean; link: string; time: string }[] = [];

  const pendingMembers = members.filter((m: any) => m.status === "pending").length;
  if (pendingMembers > 0) result.push({ id: "auto_pend", ar: `${pendingMembers} طلب عضوية ينتظر الموافقة`, en: `${pendingMembers} membership request(s) awaiting approval`, unread: true, link: "/members", time: "الآن" });
  
  const pendingPapers = papers.filter((p: any) => p.status === "submitted").length;
  if (pendingPapers > 0) result.push({ id: "auto_paper", ar: `${pendingPapers} بحث ينتظر التحكيم العلمي`, en: `${pendingPapers} paper(s) awaiting peer review`, unread: true, link: "/researchers", time: "الآن" });

  const openAwards = awards.filter((a: any) => a.status === "open").length;
  if (openAwards > 0) result.push({ id: "auto_awards", ar: `${openAwards} جائزة مفتوحة للتقديم`, en: `${openAwards} open award(s) accepting applications`, unread: false, link: "/awards", time: "اليوم" });

  manual.slice(0, 3).forEach((n: any) => result.push({ id: n.id, ar: n.titleAr, en: n.titleEn, unread: !n.isRead, link: "/notifications", time: new Date(n.createdAt).toLocaleDateString() }));

  return result.slice(0, 5);
}

export default function Header({ onMenuToggle }: HeaderProps) {
  const { t, language, toggleLanguage, setLanguage, toggleTheme, theme, currentUser, logout } = useApp();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [unreadCount, setUnreadCount] = useState(getUnreadCount);
  const [notifs, setNotifs] = useState(getRecentNotifs);
  const [pendingMemberCount, setPendingMemberCount] = useState(getPendingMembershipCount);
  const navigate = useNavigate();

  useEffect(() => {
    const refresh = () => { 
      setUnreadCount(getUnreadCount()); 
      setNotifs(getRecentNotifs()); 
      setPendingMemberCount(getPendingMembershipCount());
    };
    window.addEventListener("brains_data_changed", refresh);
    window.addEventListener("storage", refresh);
    // Poll every 15 seconds for real-time membership notifications
    const interval = setInterval(refresh, 15000);
    window.addEventListener("brains_review_decision", (e: any) => {
      const { title, decision } = e.detail || {};
      const msg = `قرار تحكيم: ${decision === "accepted" ? "✅ قُبل" : decision === "rejected" ? "❌ رُفض" : "✏️ يحتاج تعديل"} - ${title?.substring(0, 30)}`;
      console.log(msg);
      refresh();
      if ("Notification" in window && Notification.permission === "granted") {
        new Notification("BRAINS - قرار تحكيم", { body: msg, icon: "/favicon.svg" });
      }
    });
    window.addEventListener("brains_member_status", (e: any) => {
      const { name, status } = e.detail || {};
      if ("Notification" in window && Notification.permission === "granted") {
        new Notification("BRAINS - تحديث عضوية", {
          body: `${status === "active" ? "✅ تم قبول" : "❌ تم رفض"} طلب ${name}`,
          icon: "/favicon.svg"
        });
      }
      refresh();
    });
    return () => {
      window.removeEventListener("brains_data_changed", refresh);
      window.removeEventListener("storage", refresh);
      clearInterval(interval);
    };
  }, []);

  // Request notification permission on load
  useEffect(() => {
    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission();
    }
  }, []);

  const handleLogout = () => { logout(); navigate("/login"); };

  const markAllRead = () => {
    const manual = JSON.parse(localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS) || "[]");
    const updated = manual.map((n: any) => ({ ...n, isRead: true }));
    localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(updated));
    setUnreadCount(0);
    setNotifs(prev => prev.map(n => ({ ...n, unread: false })));
  };

  return (
    <header className="sticky top-0 z-30 h-16 glass border-b border-border flex items-center gap-3 px-4">
      <button onClick={onMenuToggle}
              className="w-9 h-9 rounded-xl border border-border flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted transition-all">
        <Menu className="w-4 h-4" />
      </button>

      <div className="flex items-center gap-2 lg:hidden">
        <img src={brainsLogo} alt="BRAINS" className="w-7 h-7 rounded-lg object-contain bg-white p-0.5" />
        <span className="font-bold text-foreground text-sm">BRAINS</span>
      </div>

      <div className="hidden sm:flex flex-1 max-w-xs">
        <GlobalSearch />
      </div>

      {/* Advanced Search shortcut */}
      <Link to="/search" className="hidden md:flex items-center gap-1.5 h-9 px-3 rounded-xl border border-border text-xs text-muted-foreground hover:text-foreground hover:bg-muted transition-all">
        <Search className="w-3.5 h-3.5" />
        {t("بحث متقدم", "Advanced")}
      </Link>

      <div className="flex items-center gap-2 ms-auto">
        {/* PWA Install */}
        <button onClick={() => {
          if ((window as any).__pwaPrompt) { (window as any).__pwaPrompt.prompt(); }
          else { alert(t("افتح قائمة المتصفح → 'إضافة إلى الشاشة الرئيسية'", "Open browser menu → 'Add to Home Screen'")); }
        }} className="hidden sm:flex items-center gap-1.5 h-9 px-3 rounded-xl bg-primary/10 text-primary border border-primary/20 text-xs font-semibold hover:bg-primary/20 transition-all">
          <Download className="w-3.5 h-3.5" />
          <span className="hidden md:block">{t("تثبيت", "Install")}</span>
        </button>

        {/* Language */}
        <div className="relative">
          <select
            value={language}
            onChange={e => setLanguage(e.target.value)}
            className="h-9 pe-3 ps-3 rounded-xl border border-border text-xs font-semibold text-muted-foreground hover:text-foreground hover:bg-muted transition-all bg-transparent cursor-pointer appearance-none"
          >
            <option value="ar">العربية</option>
            <option value="en">English</option>
            <option value="fr">Français</option>
            <option value="de">Deutsch</option>
            <option value="ur">اردو</option>
            <option value="hi">हिन्दी</option>
          </select>
        </div>

        {/* Theme */}
        <button onClick={toggleTheme} className="w-9 h-9 rounded-xl border border-border flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted transition-all">
          {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>

        {/* Notifications - LIVE COUNT with membership ping */}
        <div className="relative">
          <button onClick={() => { setShowNotifications(!showNotifications); setShowUserMenu(false); }}
                  className="w-9 h-9 rounded-xl border border-border flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted transition-all relative">
            <Bell className={`w-4 h-4 ${unreadCount > 0 ? "text-primary animate-pulse" : ""}`} />
            {unreadCount > 0 && (
              <span className="absolute -top-0.5 -end-0.5 min-w-[18px] h-[18px] bg-red-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center px-0.5">
                {unreadCount > 9 ? "9+" : unreadCount}
              </span>
            )}
          </button>

          {showNotifications && (
            <div className="absolute end-0 top-12 w-80 rounded-2xl border border-border bg-card shadow-2xl overflow-hidden z-50">
              <div className="px-4 py-3 border-b border-border flex items-center justify-between">
                <h3 className="font-semibold text-foreground text-sm">{t("الإشعارات", "Notifications")}</h3>
                <div className="flex items-center gap-2">
                  {unreadCount > 0 && (
                    <>
                      <span className="badge status-review text-[10px]">{unreadCount} {t("جديد", "new")}</span>
                      <button onClick={markAllRead} className="text-[10px] text-primary hover:underline">{t("تعليم كمقروء", "Mark all read")}</button>
                    </>
                  )}
                </div>
              </div>
              {/* Pending membership alert */}
              {pendingMemberCount > 0 && (
                <Link to="/members" onClick={() => setShowNotifications(false)}
                      className="flex items-center gap-3 px-4 py-3 bg-amber-500/10 border-b border-amber-500/20 hover:bg-amber-500/15 transition-colors">
                  <div className="w-8 h-8 rounded-xl bg-amber-500/20 flex items-center justify-center shrink-0">
                    <Bell className="w-4 h-4 text-amber-500 animate-pulse" />
                  </div>
                  <div className="flex-1">
                    <p className="text-xs font-semibold text-amber-700 dark:text-amber-400">
                      {t(`${pendingMemberCount} طلب عضوية ينتظر الموافقة`, `${pendingMemberCount} membership request(s) pending`)}
                    </p>
                    <p className="text-[10px] text-amber-600/70">{t("اضغط للمراجعة والقبول", "Click to review and approve")}</p>
                  </div>
                  <span className="badge bg-red-500 text-white text-[10px] font-bold px-1.5">{pendingMemberCount}</span>
                </Link>
              )}
              <div className="divide-y divide-border max-h-64 overflow-y-auto">
                {notifs.length === 0 ? (
                  <div className="py-8 text-center text-muted-foreground text-sm"><Bell className="w-8 h-8 mx-auto mb-2 opacity-30" />{t("لا توجد إشعارات", "No notifications")}</div>
                ) : notifs.map(n => (
                  <Link key={n.id} to={n.link} onClick={() => setShowNotifications(false)}
                        className={`flex items-start gap-2 px-4 py-3 hover:bg-muted/50 cursor-pointer transition-colors block ${n.unread ? "bg-primary/3" : ""}`}>
                    {n.unread && <div className="w-2 h-2 rounded-full bg-primary mt-1.5 shrink-0" />}
                    <div className={`flex-1 ${!n.unread ? "ms-4" : ""}`}>
                      <p className="text-xs text-foreground leading-snug">{language === "ar" ? n.ar : n.en}</p>
                      <p className="text-[10px] text-muted-foreground mt-0.5">{n.time}</p>
                    </div>
                  </Link>
                ))}
              </div>
              <Link to="/notifications" onClick={() => setShowNotifications(false)}
                    className="block text-center py-2.5 text-xs text-primary font-semibold border-t border-border hover:bg-muted/30 transition-colors">
                {t("عرض جميع الإشعارات", "View all notifications")}
              </Link>
            </div>
          )}
        </div>

        {/* User Menu */}
        {currentUser && (
          <div className="relative">
            <button onClick={() => { setShowUserMenu(!showUserMenu); setShowNotifications(false); }}
                    className="flex items-center gap-2 h-9 px-2 rounded-xl border border-border hover:bg-muted transition-all">
              <div className="w-6 h-6 rounded-full gradient-primary flex items-center justify-center text-white text-xs font-bold shrink-0">
                {(language === "ar" ? currentUser.fullNameAr : currentUser.fullNameEn)?.charAt(0) || "U"}
              </div>
              <span className="hidden md:block text-xs font-semibold text-foreground max-w-24 truncate">
                {language === "ar" ? currentUser.fullNameAr : currentUser.fullNameEn}
              </span>
              <ChevronDown className="w-3 h-3 text-muted-foreground" />
            </button>
            {showUserMenu && (
              <div className="absolute end-0 top-12 w-52 rounded-2xl border border-border bg-card shadow-2xl overflow-hidden z-50">
                <div className="px-4 py-3 border-b border-border">
                  <p className="text-sm font-semibold text-foreground truncate">{language === "ar" ? currentUser.fullNameAr : currentUser.fullNameEn}</p>
                  <p className="text-xs text-muted-foreground truncate">{currentUser.email}</p>
                </div>
                <div className="py-1">
                  {[
                    { icon: Crown, ar: "لوحة الرئيسة", en: "Executive Dashboard", link: "/executive" },
                    { icon: Layers, ar: "إدارة المنصة CMS", en: "Platform CMS", link: "/platform-cms" },
                    { icon: User, ar: "ملفي الشخصي", en: "My Profile", link: "/settings" },
                    { icon: CreditCard, ar: "بطاقة العضوية", en: "Membership Card", link: "/membership-card" },
                    { icon: Award, ar: "الشهادات الرقمية", en: "Digital Certificates", link: "/certificates" },
                    { icon: Settings, ar: "الإعدادات", en: "Settings", link: "/settings" },
                  ].map(item => (
                    <Link key={item.link + item.en} to={item.link} onClick={() => setShowUserMenu(false)}
                          className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-foreground hover:bg-muted transition-colors">
                      <item.icon className="w-4 h-4 text-muted-foreground" />
                      {t(item.ar, item.en)}
                    </Link>
                  ))}
                </div>
                <div className="border-t border-border py-1">
                  <button onClick={handleLogout} className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-red-500 hover:bg-red-500/10 transition-colors">
                    <LogOut className="w-4 h-4" />
                    {t("تسجيل الخروج", "Sign Out")}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {(showUserMenu || showNotifications) && (
        <div className="fixed inset-0 z-40" onClick={() => { setShowUserMenu(false); setShowNotifications(false); }} />
      )}
    </header>
  );
}
