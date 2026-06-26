import { useMemo, useState } from "react";
import { Command } from "cmdk";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard,
  Database,
  Map,
  FileText,
  Sparkles,
  Search,
  ArrowRight,
  Sun,
  Moon,
  ScanLine,
  Shield,
  ShieldAlert,
  Key,
  FileSignature,
  KeyRound,
  Server,
  Network,
  Mail,
  Building2,
  CornerDownLeft,
} from "lucide-react";
import { useAppStore } from "@/store/app-store";
import { getAllAssets } from "@/data/mock-assets";
import { isPQC } from "@/data/algorithms";
import type { CryptoAsset } from "@/lib/risk-engine";
import { RISK_COLOR } from "@/lib/risk-engine";
import { cn } from "@/lib/utils";

export function CommandPalette() {
  const { paletteOpen, setPaletteOpen, setChatOpen, setReportOpen, toggleTheme, theme } =
    useAppStore();
  const [query, setQuery] = useState("");
  const navigate = useNavigate();

  const assets = useMemo(() => getAllAssets(), []);

  const close = () => {
    setPaletteOpen(false);
    setQuery("");
  };

  const go = (to: string) => {
    close();
    navigate(to);
  };

  // Filter top-matching assets ourselves (cmdk's filter is fine but we want to limit to top 8).
  const filteredAssets = useMemo(() => {
    if (!query.trim()) {
      return assets
        .filter((a) => !isPQC(a.keyAlgorithm))
        .sort((a, b) => b.risk.score - a.risk.score)
        .slice(0, 6);
    }
    const q = query.toLowerCase();
    return assets
      .filter(
        (a) =>
          a.subjectCN.toLowerCase().includes(q) ||
          a.id.toLowerCase().includes(q) ||
          a.keyAlgorithm.toLowerCase().includes(q) ||
          a.type.toLowerCase().includes(q) ||
          a.team.toLowerCase().includes(q)
      )
      .slice(0, 8);
  }, [assets, query]);

  return (
    <AnimatePresence>
      {paletteOpen && (
        <Command.Dialog
          open={paletteOpen}
          onOpenChange={(o) => {
            if (!o) close();
          }}
          label="Global Command Palette"
          className="fixed inset-0 z-50 flex items-start justify-center p-4 pt-[12vh]"
          overlayClassName="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0"
          contentClassName="relative z-50 w-full max-w-2xl"
          shouldFilter={false}
        >
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="glass-strong rounded-2xl shadow-elevated border border-white/10 overflow-hidden"
          >
            {/* Top quantum gradient hairline */}
            <div className="h-px w-full bg-gradient-to-r from-transparent via-quantum-400/60 to-transparent" />

            {/* Search input */}
            <div className="flex items-center gap-3 px-4 py-3.5 border-b border-white/5">
              <Search className="h-4 w-4 text-fg-muted shrink-0" />
              <Command.Input
                autoFocus
                placeholder="Search assets, navigate, or ask CryptoAtlas AI…"
                value={query}
                onValueChange={setQuery}
                className="flex-1 bg-transparent text-sm text-fg placeholder:text-fg-subtle focus:outline-none"
              />
              <kbd className="hidden sm:inline-flex items-center font-mono text-[10px] rounded border border-white/10 bg-white/5 px-1.5 py-0.5 text-fg-muted">
                ESC
              </kbd>
            </div>

            <Command.List className="max-h-[60vh] overflow-y-auto py-2">
              <Command.Empty className="px-4 py-8 text-center text-sm text-fg-muted">
                No matches for "<span className="text-fg">{query}</span>"
              </Command.Empty>

              {/* AI Quick Actions */}
              <CmdGroup heading="Ask CryptoAtlas AI">
                <CmdItem
                  value="ai-chat ask cryptoatlas chat panel"
                  icon={<Sparkles className="h-3.5 w-3.5" />}
                  label="Open AI chat panel"
                  hint="⌘J"
                  accent
                  onSelect={() => {
                    close();
                    setChatOpen(true);
                  }}
                />
                <CmdItem
                  value="generate executive report briefing pdf"
                  icon={<FileText className="h-3.5 w-3.5" />}
                  label="Generate executive report"
                  hint="Board-ready"
                  accent
                  onSelect={() => {
                    close();
                    setReportOpen(true);
                  }}
                />
                {query.trim() && (
                  <CmdItem
                    value={`ask-${query}`}
                    icon={<CornerDownLeft className="h-3.5 w-3.5" />}
                    label={`Ask AI: "${query}"`}
                    hint="Press Enter"
                    accent
                    onSelect={() => {
                      close();
                      setChatOpen(true);
                      // Note: input transfer to chat is best-effort — user can paste.
                    }}
                  />
                )}
              </CmdGroup>

              {/* Navigation */}
              <CmdGroup heading="Navigate">
                <CmdItem
                  value="nav-dashboard home overview"
                  icon={<LayoutDashboard className="h-3.5 w-3.5" />}
                  label="Dashboard"
                  hint="Overview"
                  onSelect={() => go("/dashboard")}
                />
                <CmdItem
                  value="nav-inventory assets certificates"
                  icon={<Database className="h-3.5 w-3.5" />}
                  label="Cryptographic Inventory"
                  hint="All assets"
                  onSelect={() => go("/inventory")}
                />
                <CmdItem
                  value="nav-roadmap migration plan timeline"
                  icon={<Map className="h-3.5 w-3.5" />}
                  label="Migration Roadmap"
                  hint="Quarterly plan"
                  onSelect={() => go("/roadmap")}
                />
                <CmdItem
                  value="nav-landing home tour"
                  icon={<Sparkles className="h-3.5 w-3.5" />}
                  label="Tour / Re-scan"
                  hint="Replay onboarding"
                  onSelect={() => go("/")}
                />
              </CmdGroup>

              {/* Assets */}
              {filteredAssets.length > 0 && (
                <CmdGroup heading={query.trim() ? "Matching assets" : "Top critical assets"}>
                  {filteredAssets.map((a) => (
                    <AssetItem
                      key={a.id}
                      asset={a}
                      onSelect={() => go(`/inventory/${a.id}`)}
                    />
                  ))}
                </CmdGroup>
              )}

              {/* Quick filters */}
              <CmdGroup heading="Filters">
                <CmdItem
                  value="filter-critical risk only"
                  icon={<ShieldAlert className="h-3.5 w-3.5 text-risk-critical" />}
                  label="Show Critical assets only"
                  onSelect={() => {
                    useAppStore.getState().setRiskFilter("Critical");
                    go("/inventory");
                  }}
                />
                <CmdItem
                  value="filter-rsa weak algorithm"
                  icon={<Key className="h-3.5 w-3.5 text-risk-high" />}
                  label="Show RSA-2048 only"
                  onSelect={() => {
                    useAppStore.getState().setAlgorithmFilter("RSA-2048");
                    go("/inventory");
                  }}
                />
                <CmdItem
                  value="filter-clear-all reset"
                  icon={<Shield className="h-3.5 w-3.5" />}
                  label="Clear all filters"
                  onSelect={() => {
                    useAppStore.getState().setRiskFilter(null);
                    useAppStore.getState().setAlgorithmFilter(null);
                    close();
                  }}
                />
              </CmdGroup>

              {/* Theme */}
              <CmdGroup heading="Preferences">
                <CmdItem
                  value="theme-toggle dark light"
                  icon={
                    theme === "dark" ? (
                      <Sun className="h-3.5 w-3.5" />
                    ) : (
                      <Moon className="h-3.5 w-3.5" />
                    )
                  }
                  label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
                  onSelect={() => {
                    toggleTheme();
                    close();
                  }}
                />
                <CmdItem
                  value="replay-scan demo"
                  icon={<ScanLine className="h-3.5 w-3.5" />}
                  label="Replay quantum scan animation"
                  onSelect={() => {
                    sessionStorage.removeItem("skip-scan");
                    useAppStore.getState().setScanCompleted(false);
                    go("/scan");
                  }}
                />
              </CmdGroup>
            </Command.List>

            {/* Footer */}
            <div className="border-t border-white/5 bg-bg/40 px-4 py-2 flex items-center justify-between text-[10px] text-fg-subtle">
              <div className="flex items-center gap-3">
                <span className="flex items-center gap-1">
                  <kbd className="font-mono rounded border border-white/10 bg-white/5 px-1 py-px">↑↓</kbd>
                  navigate
                </span>
                <span className="flex items-center gap-1">
                  <kbd className="font-mono rounded border border-white/10 bg-white/5 px-1 py-px">↵</kbd>
                  select
                </span>
                <span className="flex items-center gap-1">
                  <kbd className="font-mono rounded border border-white/10 bg-white/5 px-1 py-px">esc</kbd>
                  close
                </span>
              </div>
              <span className="text-quantum-300/70">CryptoAtlas v1.0</span>
            </div>
          </motion.div>
        </Command.Dialog>
      )}
    </AnimatePresence>
  );
}

function CmdGroup({
  heading,
  children,
}: {
  heading: string;
  children: React.ReactNode;
}) {
  return (
    <Command.Group
      heading={heading}
      className={cn(
        "px-2 py-1.5",
        "[&_[cmdk-group-heading]]:px-2.5 [&_[cmdk-group-heading]]:py-1.5",
        "[&_[cmdk-group-heading]]:text-[10px] [&_[cmdk-group-heading]]:uppercase",
        "[&_[cmdk-group-heading]]:tracking-wider [&_[cmdk-group-heading]]:text-fg-subtle",
        "[&_[cmdk-group-heading]]:font-medium"
      )}
    >
      {children}
    </Command.Group>
  );
}

function CmdItem({
  value,
  icon,
  label,
  hint,
  onSelect,
  accent = false,
}: {
  value: string;
  icon: React.ReactNode;
  label: string;
  hint?: string;
  onSelect: () => void;
  accent?: boolean;
}) {
  return (
    <Command.Item
      value={value}
      onSelect={onSelect}
      className={cn(
        "flex items-center gap-3 rounded-lg px-2.5 py-2 text-sm cursor-pointer",
        "data-[selected=true]:bg-white/[0.06] data-[selected=true]:text-fg",
        "text-fg-muted transition-colors"
      )}
    >
      <span
        className={cn(
          "grid place-items-center h-6 w-6 rounded-md shrink-0",
          accent
            ? "bg-quantum-gradient text-white shadow-glow"
            : "bg-white/[0.04] text-fg-muted"
        )}
      >
        {icon}
      </span>
      <span className="flex-1 truncate">{label}</span>
      {hint && (
        <span className="text-[10px] text-fg-subtle font-mono">{hint}</span>
      )}
      <ArrowRight className="h-3 w-3 text-fg-subtle/0 group-data-[selected=true]:text-fg-subtle" />
    </Command.Item>
  );
}

function AssetItem({
  asset,
  onSelect,
}: {
  asset: CryptoAsset;
  onSelect: () => void;
}) {
  const Icon = assetIcon(asset.type);
  return (
    <Command.Item
      value={`asset-${asset.id}-${asset.subjectCN}-${asset.keyAlgorithm}-${asset.type}-${asset.team}`}
      onSelect={onSelect}
      className={cn(
        "flex items-center gap-3 rounded-lg px-2.5 py-2 text-sm cursor-pointer",
        "data-[selected=true]:bg-white/[0.06]",
        "text-fg-muted transition-colors"
      )}
    >
      <span className="grid place-items-center h-6 w-6 rounded-md bg-white/[0.04] text-fg-muted shrink-0">
        <Icon className="h-3.5 w-3.5" />
      </span>
      <div className="flex-1 min-w-0 flex items-center gap-2">
        <span className="truncate text-fg">{asset.subjectCN}</span>
        <span className="text-[10px] text-fg-subtle">·</span>
        <span className="text-[11px] text-fg-muted shrink-0">
          {asset.keyAlgorithm}
        </span>
      </div>
      <span
        className="text-[10px] font-medium px-1.5 py-px rounded shrink-0"
        style={{
          background: `${RISK_COLOR[asset.risk.level]}1f`,
          color: RISK_COLOR[asset.risk.level],
          border: `1px solid ${RISK_COLOR[asset.risk.level]}40`,
        }}
      >
        {asset.risk.level}
      </span>
    </Command.Item>
  );
}

function assetIcon(t: CryptoAsset["type"]) {
  switch (t) {
    case "TLS Certificate":
      return Shield;
    case "Code-Signing Certificate":
      return FileSignature;
    case "SSH Key":
      return KeyRound;
    case "KMS Master Key":
      return Key;
    case "JWT Signing Key":
      return KeyRound;
    case "VPN/IPsec":
      return Network;
    case "S/MIME Certificate":
      return Mail;
    case "CA Intermediate":
      return Server;
    case "CA Root":
      return Building2;
    default:
      return Shield;
  }
}
