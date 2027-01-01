import { Link } from "react-router-dom";
import { useLocation } from "react-router-dom";
import {
  LayoutDashboard, Users, BookOpen, Lightbulb, Calendar,
  GraduationCap, Trophy, Users2, Library, Sparkles, BarChart3, Settings,
  FolderOpen, GitBranch, DollarSign, Handshake, Bell, CreditCard,
  Crown, Award, Building, Layers, Shield, Search, ClipboardList,
  Globe, LogOut, X, ChevronLeft, ChevronRight
} from "lucide-react";
import { useApp } from "@/contexts/AppContext";
import { NAV_ITEMS } from "@/constants";
import brainsLogo from "@/assets/brains-logo.jpeg";

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  LayoutDashboard, Users, BookOpen, Lightbulb, Calendar,
  GraduationCap, Trophy, Users2, Library, Sparkles, BarChart3, Settings,
  FolderOpen, GitBranch, DollarSign, Handshake, Bell, CreditCard,
  Crown, Award, Building, Layers, Shield, Search, ClipboardList,
};

interface SidebarProps {
  isMobileOpen?: boolean;
  onClose?: () => void;
}

export default function Sidebar({ isMobileOpen, onClose }: SidebarProps) {
  const { t, language, currentUser, logout, sidebarOpen } = useApp();
  const location = useLocation();

  if (!sidebarOpen && !isMobileOpen) return null;

  return (
    <>
      {/* Mobile Overlay */}
      {isMobileOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-30 lg:hidden" onClick={onClose} />
      )}

      <aside className={`sidebar z-40 ${isMobileOpen ? "!translate-x-0 shadow-2xl" : ""}`}>
        {/* Logo */}
        <div className="flex items-center gap-3 px-4 py-4 border-b border-border/50 shrink-0">
          <div className="relative">
            <img src={brainsLogo} alt="BRAINS"
                 className="w-12 h-12 rounded-xl object-contain bg-white p-0.5 shrink-0 shadow-md logo-glow"
                 style={{ boxShadow: "0 0 20px rgba(27,108,181,0.4), 0 0 40px rgba(6,148,162,0.2)" }} />
            <div className="absolute -bottom-0.5 -end-0.5 w-3 h-3 bg-emerald-500 rounded-full border-2 border-card" style={{ boxShadow: "0 0 6px rgba(16,185,129,0.8)" }} />
          </div>
          <div className="min-w-0 flex-1">
            <h1 className="font-extrabold text-foreground text-sm leading-none luminous-title">BRAINS</h1>
            <p className="text-muted-foreground text-[9px] mt-0.5 leading-tight" style={{fontVariantLigatures:'none',fontFeatureSettings:'"liga" 0,"clig" 0'}}>{t("الجمعية البحرينية", "Bahrain Researchers\u200b & Inventors")}</p>
          </div>
          {isMobileOpen && (
            <button onClick={onClose} className="text-muted-foreground hover:text-foreground lg:hidden p-1">
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-0.5">
          {NAV_ITEMS.map(item => {
            const Icon = iconMap[item.icon];
            const isActive = location.pathname === item.path ||
              (item.path !== "/dashboard" && location.pathname.startsWith(item.path));
            const ChevronIcon = language === "ar" ? ChevronLeft : ChevronRight;

            return (
              <Link key={item.id} to={item.path} onClick={onClose}
                    className={`nav-item ${isActive ? "active" : ""}`}>
                {Icon && <Icon className={`w-4 h-4 shrink-0 ${isActive ? "text-primary" : ""}`} />}
                <span className="flex-1 text-sm">{t(item.ar, item.en)}</span>
                {isActive && <ChevronIcon className="w-3 h-3 text-primary opacity-60" />}
              </Link>
            );
          })}
        </nav>

        {/* Divider */}
        <div className="neon-divider mx-3 mb-2" />

        {/* Public Website */}
        <div className="px-2 pb-1 shrink-0">
          <Link to="/" className="nav-item text-muted-foreground">
            <Globe className="w-4 h-4 shrink-0" />
            <span className="text-sm">{t("الموقع الإلكتروني", "Public Website")}</span>
          </Link>
        </div>

        {/* User Profile */}
        {currentUser && (
          <div className="px-2 pb-4 shrink-0">
            <div className="rounded-xl border border-border/50 bg-muted/30 p-3">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-8 h-8 rounded-full gradient-primary flex items-center justify-center text-white text-xs font-bold shrink-0"
                     style={{ boxShadow: "0 0 10px rgba(27,108,181,0.4)" }}>
                  {(language === "ar" ? currentUser.fullNameAr : currentUser.fullNameEn)?.charAt(0) || "U"}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold text-foreground truncate">
                    {language === "ar" ? currentUser.fullNameAr : currentUser.fullNameEn}
                  </p>
                  <p className="text-[10px] text-muted-foreground truncate">{currentUser.email}</p>
                </div>
              </div>
              <button onClick={logout}
                      className="w-full flex items-center gap-2 text-xs text-muted-foreground hover:text-red-500 transition-colors px-2 py-1.5 rounded-lg hover:bg-red-500/10">
                <LogOut className="w-3 h-3" />
                {t("تسجيل الخروج", "Sign Out")}
              </button>
            </div>
          </div>
        )}
      </aside>
    </>
  );
}
