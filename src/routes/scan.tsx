import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ShieldCheck, Activity, Zap, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAppStore } from "@/store/app-store";
import { getAllAssets } from "@/data/mock-assets";

const SCAN_DURATION_MS = 6800;

const LOG_LINES: { t: number; line: string }[] = [
  { t: 0.02, line: "[scanner] Boot · authenticating with tenant: Contoso Cloud" },
  { t: 0.05, line: "[scanner] Telemetry channels: Defender, Entra, Azure KV, KMS" },
  { t: 0.08, line: "[scanner] Probing internet-facing TLS endpoints…" },
  { t: 0.14, line: "[scanner] 312 TLS handshakes captured · parsing X.509…" },
  { t: 0.2, line: "[scanner] Hashing fingerprints (SHA-256)" },
  { t: 0.26, line: "[discover] +92 TLS certificates" },
  { t: 0.31, line: "[discover] +28 code-signing certificates" },
  { t: 0.36, line: "[discover] +42 SSH keys (host + user)" },
  { t: 0.41, line: "[discover] +24 KMS master keys (AWS / Azure / GCP)" },
  { t: 0.46, line: "[discover] +22 JWT signing keys" },
  { t: 0.5, line: "[discover] +14 S/MIME certificates" },
  { t: 0.55, line: "[discover] +16 IPsec / VPN tunnels" },
  { t: 0.6, line: "[discover] +12 certificate authorities (root + intermediate)" },
  { t: 0.64, line: "[classify] Cross-referencing NIST FIPS 203 / 204 / 205…" },
  { t: 0.7, line: "[classify] Applying Shor / Grover threat model" },
  { t: 0.76, line: "[classify] Risk model: algorithm × keysize × exposure × expiry × classification" },
  { t: 0.82, line: "[classify] 196 of 250 assets flagged quantum-vulnerable" },
  { t: 0.87, line: "[ai] Generating tenant-wide migration plan…" },
  { t: 0.92, line: "[ai] Ranking by harvest-now-decrypt-later exposure" },
  { t: 0.96, line: "[scanner] Persisting inventory · ready" },
  { t: 1.0, line: "[scanner] ✓ Scan complete. Routing to dashboard." },
];

export function ScanPage() {
  const navigate = useNavigate();
  const setScanCompleted = useAppStore((s) => s.setScanCompleted);
  const assets = useMemo(() => getAllAssets(), []);
  const targetCounts = useMemo(() => {
    const total = assets.length;
    const vulnerable = assets.filter((a) => !a.risk.isPostQuantum).length;
    const critical = assets.filter((a) => a.risk.level === "Critical").length;
    const pq = assets.filter((a) => a.risk.isPostQuantum).length;
    return { total, vulnerable, critical, pq };
  }, [assets]);

  const [progress, setProgress] = useState(0); // 0-1
  const [logIdx, setLogIdx] = useState(0);
  const startRef = useRef<number | null>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    let raf = 0;
    const step = (t: number) => {
      if (startRef.current === null) startRef.current = t;
      const elapsed = t - startRef.current;
      const p = Math.min(1, elapsed / SCAN_DURATION_MS);
      setProgress(p);
      const nextIdx = LOG_LINES.findIndex((l) => l.t > p);
      setLogIdx(nextIdx === -1 ? LOG_LINES.length : nextIdx);
      if (p < 1) raf = requestAnimationFrame(step);
      else {
        setDone(true);
        setScanCompleted(true);
        setTimeout(() => navigate("/dashboard"), 1100);
      }
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [navigate, setScanCompleted]);

  const skipToDashboard = () => {
    setScanCompleted(true);
    sessionStorage.setItem("skip-scan", "1");
    navigate("/dashboard");
  };

  const total = Math.round(targetCounts.total * progress);
  const vulnerable = Math.round(targetCounts.vulnerable * progress);
  const critical = Math.round(targetCounts.critical * progress);
  const pq = Math.round(targetCounts.pq * progress);

  return (
    <div className="relative min-h-screen overflow-hidden bg-bg">
      {/* Background grid + aurora */}
      <div className="absolute inset-0 grid-bg opacity-50" />
      <motion.div
        className="absolute -top-40 left-1/2 -translate-x-1/2 w-[60rem] h-[60rem] rounded-full blur-3xl opacity-40"
        style={{
          background:
            "radial-gradient(closest-side, rgba(124,58,237,0.6), rgba(124,58,237,0) 70%)",
        }}
        animate={{ scale: [1, 1.05, 1] }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
      />

      <div className="relative z-10 mx-auto max-w-6xl px-6 pt-12 pb-10 flex flex-col items-center">
        <div className="inline-flex items-center gap-2 chip mb-6">
          <Activity className="h-3 w-3 text-quantum-300" />
          QUANTUM SCAN · LIVE
        </div>
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-center">
          Discovering your <span className="text-quantum">cryptographic estate</span>
        </h1>
        <p className="mt-2 text-sm text-fg-muted text-center max-w-xl">
          Correlating Defender, Entra, KMS and live network telemetry with the
          NIST post-quantum standards.
        </p>

        {/* Radar */}
        <div className="relative mt-10 grid place-items-center">
          <Radar progress={progress} done={done} />
          {/* Center counter */}
          <div className="absolute inset-0 grid place-items-center pointer-events-none">
            <div className="text-center">
              <div className="text-[10px] uppercase tracking-[0.2em] text-fg-subtle">
                Assets discovered
              </div>
              <div className="text-5xl font-extrabold tabular-nums text-quantum mt-1">
                {total}
              </div>
              <div className="mt-1 text-xs text-fg-muted">
                {Math.round(progress * 100)}% · scanning
              </div>
            </div>
          </div>
        </div>

        {/* Counters */}
        <div className="mt-10 grid grid-cols-2 md:grid-cols-4 gap-3 w-full max-w-3xl">
          <StatCard
            icon={ShieldCheck}
            tone="text-risk-low"
            label="Post-quantum"
            value={pq}
          />
          <StatCard
            icon={Zap}
            tone="text-risk-high"
            label="Quantum-vulnerable"
            value={vulnerable}
          />
          <StatCard
            icon={Lock}
            tone="text-risk-critical"
            label="Critical risk"
            value={critical}
          />
          <StatCard
            icon={Activity}
            tone="text-cyan-400"
            label="Algorithms detected"
            value={Math.min(17, Math.round(progress * 17))}
          />
        </div>

        {/* Terminal log */}
        <div className="mt-10 w-full max-w-3xl glass rounded-2xl border border-white/10 overflow-hidden">
          <div className="flex items-center gap-2 px-4 py-2 border-b border-white/5 bg-white/[0.02]">
            <span className="h-2.5 w-2.5 rounded-full bg-risk-critical/70" />
            <span className="h-2.5 w-2.5 rounded-full bg-risk-medium/70" />
            <span className="h-2.5 w-2.5 rounded-full bg-risk-low/70" />
            <span className="ml-3 text-[11px] font-mono text-fg-subtle">
              cryptoatlas://scanner — live
            </span>
          </div>
          <div className="h-44 overflow-y-auto px-4 py-3 font-mono text-[11.5px] leading-relaxed text-fg-muted mask-fade-y">
            <AnimatePresence initial={false}>
              {LOG_LINES.slice(0, logIdx).map((l, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -6 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.18 }}
                  className="py-0.5"
                >
                  <span className="text-fg-subtle">
                    {String(i + 1).padStart(2, "0")} ›{" "}
                  </span>
                  <span className={i === logIdx - 1 ? "text-fg" : ""}>
                    {l.line}
                  </span>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>

        {/* Skip */}
        <button
          onClick={skipToDashboard}
          className="mt-6 text-xs text-fg-subtle hover:text-fg transition-colors"
        >
          Skip animation →
        </button>

        <AnimatePresence>
          {done && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-30 grid place-items-center pointer-events-none"
            >
              <div className="glass-strong rounded-2xl px-6 py-4 flex items-center gap-3 shadow-elevated">
                <div className="grid place-items-center h-8 w-8 rounded-full bg-risk-low/20 border border-risk-low/40">
                  <ShieldCheck className="h-4 w-4 text-risk-low" />
                </div>
                <div>
                  <div className="text-sm font-semibold text-fg">
                    Scan complete
                  </div>
                  <div className="text-xs text-fg-muted">
                    Loading your quantum posture…
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
  tone,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: number;
  tone: string;
}) {
  return (
    <div className="glass rounded-xl px-4 py-3.5">
      <div className="flex items-center justify-between">
        <span className="text-[10px] uppercase tracking-wider text-fg-subtle">
          {label}
        </span>
        <Icon className={`h-3.5 w-3.5 ${tone}`} />
      </div>
      <div className="mt-1.5 text-2xl font-bold tabular-nums text-fg">
        {value}
      </div>
    </div>
  );
}

function Radar({ progress, done }: { progress: number; done: boolean }) {
  const SIZE = 280;
  const ringCount = 4;
  const sweepRot = progress * 720; // 2 full rotations during scan

  // Generate dots that "appear" as progress advances
  const dots = useMemo(() => {
    const rng = (i: number) => {
      const x = Math.sin(i * 9301 + 49297) * 233280;
      return x - Math.floor(x);
    };
    return Array.from({ length: 40 }, (_, i) => {
      const a = rng(i * 2) * Math.PI * 2;
      const r = 14 + rng(i * 3 + 1) * 120;
      const appearAt = rng(i * 5 + 2);
      return { a, r, appearAt, id: i };
    });
  }, []);

  return (
    <div
      className="relative"
      style={{ width: SIZE, height: SIZE }}
      aria-hidden
    >
      {/* concentric rings */}
      {Array.from({ length: ringCount }).map((_, i) => (
        <div
          key={i}
          className="absolute rounded-full border border-white/8"
          style={{
            inset: `${(i + 1) * 16}px`,
            borderColor: "rgba(168,85,247,0.16)",
          }}
        />
      ))}
      {/* crosshair */}
      <div className="absolute inset-0 grid place-items-center">
        <div className="h-px w-full bg-white/5" />
      </div>
      <div className="absolute inset-0 grid place-items-center">
        <div className="w-px h-full bg-white/5" />
      </div>

      {/* sweep */}
      {!done && (
        <div
          className="absolute inset-0"
          style={{
            transform: `rotate(${sweepRot}deg)`,
            transition: "transform 80ms linear",
          }}
        >
          <div
            className="absolute left-1/2 top-1/2 origin-left h-px"
            style={{
              width: SIZE / 2,
              background:
                "linear-gradient(90deg, rgba(168,85,247,0) 0%, rgba(168,85,247,0.8) 70%, rgba(34,211,238,1) 100%)",
              boxShadow: "0 0 14px rgba(168,85,247,0.6)",
            }}
          />
          <div
            className="absolute left-1/2 top-1/2"
            style={{
              width: SIZE / 2,
              height: SIZE / 2,
              transformOrigin: "0 0",
              background:
                "conic-gradient(from 0deg, rgba(168,85,247,0.18), rgba(168,85,247,0) 28%)",
              borderRadius: "0 100% 0 0",
            }}
          />
        </div>
      )}

      {/* dots */}
      {dots.map((d) => {
        const visible = d.appearAt <= progress;
        const x = SIZE / 2 + Math.cos(d.a) * d.r;
        const y = SIZE / 2 + Math.sin(d.a) * d.r;
        return (
          <div
            key={d.id}
            className="absolute h-1.5 w-1.5 rounded-full transition-opacity duration-300"
            style={{
              left: x - 3,
              top: y - 3,
              background: d.id % 5 === 0 ? "#22D3EE" : "#A855F7",
              boxShadow:
                d.id % 5 === 0
                  ? "0 0 8px rgba(34,211,238,0.7)"
                  : "0 0 8px rgba(168,85,247,0.6)",
              opacity: visible ? 0.95 : 0,
            }}
          />
        );
      })}

      {/* center pulse */}
      <div className="absolute inset-0 grid place-items-center pointer-events-none">
        <div className="relative">
          <div className="h-3 w-3 rounded-full bg-quantum-400 shadow-glow" />
          <div className="absolute inset-0 rounded-full bg-quantum-400/40 animate-ring-pulse" />
        </div>
      </div>
    </div>
  );
}
