import { Search, Sparkles, FileText, Sun, Moon, Bell } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAppStore } from "@/store/app-store";
import { initials } from "@/lib/utils";

export function Topbar() {
  const { setPaletteOpen, setChatOpen, setReportOpen, theme, toggleTheme } =
    useAppStore();

  return (
    <header className="sticky top-0 z-30 h-14 flex items-center gap-3 border-b border-white/5 bg-bg/70 backdrop-blur-xl px-5">
      {/* Global search trigger (opens command palette) */}
      <button
        type="button"
        onClick={() => setPaletteOpen(true)}
        className="group flex items-center gap-2 h-9 px-3 rounded-lg border border-white/10 bg-white/[0.03] text-sm text-fg-muted hover:bg-white/[0.06] hover:text-fg transition-colors min-w-[280px] w-full max-w-md"
      >
        <Search className="h-4 w-4" />
        <span className="flex-1 text-left">Search assets, actions, ask AI…</span>
        <kbd className="hidden sm:inline-flex items-center font-mono text-[10px] rounded border border-white/10 bg-white/5 px-1.5 py-0.5 text-fg-muted">
          ⌘K
        </kbd>
      </button>

      <div className="flex-1" />

      <Button
        variant="secondary"
        size="sm"
        className="hidden md:inline-flex"
        onClick={() => setReportOpen(true)}
      >
        <FileText className="h-3.5 w-3.5" />
        Executive Report
      </Button>

      <Button size="sm" onClick={() => setChatOpen(true)} className="!px-3">
        <Sparkles className="h-3.5 w-3.5" />
        Ask CryptoAtlas
      </Button>

      <button
        type="button"
        aria-label="Notifications"
        className="relative grid place-items-center h-9 w-9 rounded-lg border border-white/10 bg-white/[0.03] text-fg-muted hover:text-fg hover:bg-white/[0.06] transition-colors"
      >
        <Bell className="h-4 w-4" />
        <span className="absolute top-1.5 right-1.5 h-1.5 w-1.5 rounded-full bg-risk-critical animate-pulse-glow" />
      </button>

      <button
        type="button"
        aria-label="Toggle theme"
        onClick={toggleTheme}
        className="grid place-items-center h-9 w-9 rounded-lg border border-white/10 bg-white/[0.03] text-fg-muted hover:text-fg hover:bg-white/[0.06] transition-colors"
      >
        {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
      </button>

      <div className="ml-1 flex items-center gap-2.5 pl-2.5 border-l border-white/5">
        <div className="grid place-items-center h-8 w-8 rounded-full bg-quantum-gradient text-[11px] font-bold text-white">
          {initials("Sai Sainikhil")}
        </div>
        <div className="hidden lg:flex flex-col leading-tight">
          <span className="text-xs font-semibold text-fg">Sai Sainikhil</span>
          <span className="text-[10px] text-fg-subtle">Security Architect</span>
        </div>
      </div>
    </header>
  );
}
