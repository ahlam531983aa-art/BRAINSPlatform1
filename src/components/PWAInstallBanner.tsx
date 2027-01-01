import { useState, useEffect } from "react";
import { Download, X } from "lucide-react";
import { useApp } from "@/contexts/AppContext";
import brainsLogo from "@/assets/brains-logo.jpeg";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export default function PWAInstallBanner() {
  const { t } = useApp();
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [showBanner, setShowBanner] = useState(false);
  const [installed, setInstalled] = useState(false);

  useEffect(() => {
    // Already running as installed PWA
    if (window.matchMedia("(display-mode: standalone)").matches) {
      setInstalled(true);
      return;
    }

    const dismissed = localStorage.getItem("brains_pwa_dismissed");
    if (dismissed) return;

    const handler = (e: Event) => {
      e.preventDefault();
      const prompt = e as BeforeInstallPromptEvent;
      setDeferredPrompt(prompt);
      (window as any).__pwaPrompt = prompt;
      // Show banner only when real install prompt is available
      const alreadyDismissed = localStorage.getItem("brains_pwa_dismissed");
      if (!alreadyDismissed) setShowBanner(true);
    };

    window.addEventListener("beforeinstallprompt", handler);
    window.addEventListener("appinstalled", () => {
      setInstalled(true);
      setShowBanner(false);
    });

    return () => {
      window.removeEventListener("beforeinstallprompt", handler);
    };
  }, []);

  const handleInstall = async () => {
    const prompt = deferredPrompt || (window as any).__pwaPrompt as BeforeInstallPromptEvent | undefined;
    if (!prompt) return;
    try {
      await prompt.prompt();
      const { outcome } = await prompt.userChoice;
      if (outcome === "accepted") {
        setInstalled(true);
        setShowBanner(false);
      }
      setDeferredPrompt(null);
      (window as any).__pwaPrompt = null;
    } catch (err) {
      console.log("PWA install error:", err);
    }
  };

  const handleDismiss = () => {
    setShowBanner(false);
    localStorage.setItem("brains_pwa_dismissed", "true");
  };

  if (!showBanner || installed || !deferredPrompt) return null;

  return (
    <div className="fixed bottom-4 start-4 end-4 sm:start-auto sm:end-4 sm:w-80 z-50 animate-slide-in-right">
      <div className="rounded-2xl border border-border bg-card shadow-2xl overflow-hidden">
        {/* Gradient top strip */}
        <div className="h-1 w-full" style={{ background: "linear-gradient(90deg, #1B6CB5, #0694A2)" }} />
        <div className="p-4">
          <div className="flex items-start gap-3">
            <img src={brainsLogo} alt="BRAINS" className="w-12 h-12 rounded-xl object-contain bg-white p-0.5 shadow-md shrink-0" />
            <div className="flex-1 min-w-0">
              <h3 className="font-bold text-foreground text-sm">{t("ثبّت تطبيق BRAINS", "Install BRAINS App")}</h3>
              <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">
                {t("وصول سريع من الشاشة الرئيسية", "Quick access from your home screen")}
              </p>
              <div className="flex flex-wrap gap-1.5 mt-1.5">
                {[t("الشاشة الرئيسية", "Home screen"), t("وصول سريع", "Quick access")].map(f => (
                  <span key={f} className="text-[10px] px-2 py-0.5 bg-primary/10 text-primary rounded-full font-medium">{f}</span>
                ))}
              </div>
            </div>
            <button onClick={handleDismiss} className="text-muted-foreground hover:text-foreground shrink-0 -mt-1">
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="flex gap-2 mt-3">
            <button onClick={handleInstall}
                    className="flex-1 btn-primary text-xs py-2 gap-1.5">
              <Download className="w-3.5 h-3.5" />
              {t("تثبيت الآن", "Install Now")}
            </button>
            <button onClick={handleDismiss} className="btn-outline text-xs py-2 px-3">
              {t("لاحقاً", "Later")}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
