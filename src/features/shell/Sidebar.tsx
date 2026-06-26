import { NavLink } from "react-router-dom";
import { motion } from "framer-motion";
import {
  LayoutDashboard,
  Database,
  Map,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";

const links = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/inventory", label: "Inventory", icon: Database },
  { to: "/roadmap", label: "Roadmap", icon: Map },
];

export function Sidebar() {
  return (
    <aside className="hidden md:flex w-[240px] shrink-0 flex-col border-r border-white/5 bg-bg-subtle/40 backdrop-blur-md">
      <div className="flex h-14 items-center gap-2.5 px-5 border-b border-white/5">
        <BrandMark />
        <div className="flex flex-col leading-tight">
          <span className="text-sm font-bold text-fg">CryptoAtlas</span>
          <span className="text-[10px] text-fg-subtle font-medium tracking-wider uppercase">
            v1.0 · preview
          </span>
        </div>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-0.5">
        <p className="px-2 pb-2 text-[10.5px] font-semibold uppercase tracking-wider text-fg-subtle">
          Workspace
        </p>
        {links.map((l) => (
          <NavLink
            key={l.to}
            to={l.to}
            className={({ isActive }) =>
              cn(
                "group relative flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                isActive
                  ? "bg-white/[0.06] text-fg"
                  : "text-fg-muted hover:bg-white/[0.04] hover:text-fg"
              )
            }
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <motion.span
                    layoutId="nav-active"
                    className="absolute inset-0 rounded-lg border border-quantum-400/30 bg-quantum-500/10"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}
                <l.icon className="relative h-4 w-4" />
                <span className="relative">{l.label}</span>
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="mx-3 mb-3 mt-2 glass rounded-xl p-3">
        <div className="flex items-center gap-2 text-[11px] font-semibold text-quantum-200">
          <Sparkles className="h-3.5 w-3.5" />
          AI · POWERED BY GPT-4o
        </div>
        <p className="mt-1.5 text-[11px] text-fg-muted leading-relaxed">
          Press{" "}
          <kbd className="font-mono text-[10px] rounded border border-white/10 bg-white/5 px-1 py-px">
            ⌘K
          </kbd>{" "}
          for instant search, AI insights, and asset actions.
        </p>
      </div>

      <div className="px-5 py-3 border-t border-white/5 flex items-center gap-2 text-[11px] text-fg-subtle">
        <ShieldCheck className="h-3.5 w-3.5 text-risk-low" />
        Tenant: <span className="text-fg-muted font-medium">Contoso Cloud</span>
      </div>
    </aside>
  );
}

export function BrandMark({ size = 32 }: { size?: number }) {
  return (
    <div
      className="relative grid place-items-center rounded-lg overflow-hidden"
      style={{ width: size, height: size }}
    >
      <div className="absolute inset-0 bg-quantum-gradient" />
      <svg
        viewBox="0 0 32 32"
        fill="none"
        className="relative z-10"
        style={{ width: size * 0.72, height: size * 0.72 }}
      >
        <circle cx="16" cy="16" r="10" stroke="white" strokeOpacity="0.9" strokeWidth="1.5" />
        <circle cx="16" cy="16" r="5" stroke="white" strokeOpacity="0.85" strokeWidth="1.2" />
        <circle cx="16" cy="6" r="1.6" fill="white" />
        <circle cx="16" cy="26" r="1.6" fill="white" />
        <circle cx="6" cy="16" r="1.6" fill="white" />
        <circle cx="26" cy="16" r="1.6" fill="white" />
      </svg>
    </div>
  );
}
