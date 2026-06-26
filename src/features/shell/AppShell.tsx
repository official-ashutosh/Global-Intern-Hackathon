import { Outlet, useNavigate } from "react-router-dom";
import { useEffect } from "react";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Sidebar } from "./Sidebar";
import { Topbar } from "./Topbar";
import { CommandPalette } from "./CommandPalette";
import { ChatPanel } from "@/features/ai/ChatPanel";
import { ExecutiveReportModal } from "@/features/ai/ExecutiveReportModal";
import { useAppStore } from "@/store/app-store";

export function AppShell() {
  const { setPaletteOpen, setChatOpen, scanCompleted } = useAppStore();
  const navigate = useNavigate();

  // If user lands inside the app without ever scanning, send them through
  // the opening story once.
  useEffect(() => {
    if (!scanCompleted && typeof window !== "undefined") {
      const intent = sessionStorage.getItem("skip-scan");
      if (!intent) {
        navigate("/", { replace: true });
      }
    }
  }, [scanCompleted, navigate]);

  // Global hotkeys
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen(true);
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "j") {
        e.preventDefault();
        setChatOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [setPaletteOpen, setChatOpen]);

  return (
    <TooltipProvider delayDuration={120}>
      {/* Global ambient background */}
      <div className="fixed inset-0 -z-10 bg-quantum-radial" />
      <div className="fixed inset-0 -z-10 grid-bg opacity-60" />

      <div className="flex h-screen overflow-hidden">
        <Sidebar />
        <div className="flex flex-1 flex-col overflow-hidden">
          <Topbar />
          <main className="flex-1 overflow-y-auto">
            <Outlet />
          </main>
        </div>
      </div>

      <CommandPalette />
      <ChatPanel />
      <ExecutiveReportModal />
    </TooltipProvider>
  );
}
