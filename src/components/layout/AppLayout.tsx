import { useState } from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "@/components/layout/Sidebar";
import Header from "@/components/layout/Header";
import { useApp } from "@/contexts/AppContext";

export default function AppLayout() {
  const { sidebarOpen, setSidebarOpen } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);

  const toggleMobile = () => setMobileOpen(!mobileOpen);
  const closeMobile = () => setMobileOpen(false);

  return (
    <div className="min-h-screen bg-background">
      {/* Sidebar */}
      <Sidebar
        isMobileOpen={mobileOpen}
        onClose={closeMobile}
      />

      {/* Main Content */}
      <div className="main-content flex flex-col min-h-screen">
        <Header onMenuToggle={toggleMobile} />
        <main className="flex-1 p-4 sm:p-6 overflow-x-hidden">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
