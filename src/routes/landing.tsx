import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ShieldCheck,
  ScanSearch,
  Compass,
  Sparkles,
  ArrowRight,
  Play,
  Activity,
  Lock,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { BrandMark } from "@/features/shell/Sidebar";
import { useAppStore } from "@/store/app-store";

const FEATURES = [
  {
    icon: ScanSearch,
    title: "Discover",
    body: "Continuously inventory every certificate, key, and exchange across the enterprise — no agents required.",
    tint: "from-cyan-500/40 to-cyan-500/0",
  },
  {
    icon: Activity,
    title: "Classify",
    body: "AI-powered risk scoring quantifies quantum exposure asset-by-asset, with traceable reasoning you can defend.",
    tint: "from-violet-500/40 to-violet-500/0",
  },
  {
    icon: Compass,
    title: "Visualize",
    body: "A single pane of glass for quantum readiness — algorithm posture, expiry windows, HNDL exposure, and team ownership.",
    tint: "from-fuchsia-500/40 to-fuchsia-500/0",
  },
  {
    icon: Lock,
    title: "Migrate",
    body: "Generate a prioritized roadmap to ML-KEM and ML-DSA with phased timelines, owners, and effort estimates.",
    tint: "from-indigo-500/40 to-indigo-500/0",
  },
];

export function LandingPage() {
  const navigate = useNavigate();
  const { setScanCompleted } = useAppStore();

  const startScan = () => {
    setScanCompleted(false);
    sessionStorage.removeItem("skip-scan");
    navigate("/scan");
  };

  const skipToDashboard = () => {
    setScanCompleted(true);
    sessionStorage.setItem("skip-scan", "1");
    navigate("/dashboard");
  };

  return (
    <div className="relative min-h-screen overflow-hidden">
      {/* Aurora background */}
      <AuroraBackdrop />

      {/* Top nav */}
      <header className="relative z-20 mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
        <Link to="/" className="flex items-center gap-2.5">
          <BrandMark size={36} />
          <span className="font-bold text-lg tracking-tight">CryptoAtlas</span>
        </Link>
        <div className="hidden md:flex items-center gap-7 text-sm text-fg-muted">
          <a href="#features" className="link-underline hover:text-fg">Capabilities</a>
          <a href="#metrics" className="link-underline hover:text-fg">Why now</a>
          <a href="#cta" className="link-underline hover:text-fg">Get started</a>
        </div>
        <Button variant="secondary" size="sm" onClick={skipToDashboard}>
          Skip intro
          <ArrowRight className="h-3.5 w-3.5" />
        </Button>
      </header>

      {/* Hero */}
      <section className="relative z-10 mx-auto max-w-7xl px-6 pt-12 pb-20 text-center">
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] backdrop-blur-md px-3 py-1.5 text-xs"
        >
          <span className="relative flex h-2 w-2">
            <span className="absolute inset-0 rounded-full bg-quantum-400 animate-ping" />
            <span className="relative h-2 w-2 rounded-full bg-quantum-400" />
          </span>
          <span className="text-fg-muted">
            NIST FIPS 203 / 204 / 205 finalised · Aug 2024
          </span>
          <span className="text-fg-subtle">·</span>
          <span className="text-fg">The clock is ticking</span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.05 }}
          className="mt-8 text-5xl md:text-7xl font-extrabold tracking-tight leading-[1.05]"
        >
          Mapping the road to{" "}
          <span className="text-quantum">quantum safety.</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.15 }}
          className="mx-auto mt-6 max-w-2xl text-lg text-fg-muted leading-relaxed"
        >
          CryptoAtlas is an AI-powered cryptographic discovery and risk
          intelligence platform. Inventory every certificate and key, classify
          quantum exposure, and generate a prioritized migration roadmap —
          before adversaries can{" "}
          <span className="text-fg font-semibold">harvest now and decrypt later.</span>
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.25 }}
          className="mt-9 flex flex-col sm:flex-row items-center justify-center gap-3"
        >
          <Button size="lg" onClick={startScan} className="px-6">
            <ScanSearch className="h-4 w-4" />
            Start Quantum Scan
          </Button>
          <Button variant="secondary" size="lg" onClick={skipToDashboard}>
            <Play className="h-3.5 w-3.5" />
            See the demo dashboard
          </Button>
        </motion.div>

        {/* Live counters */}
        <LiveStatsRibbon />
      </section>

      {/* Features grid */}
      <section
        id="features"
        className="relative z-10 mx-auto max-w-7xl px-6 pb-24"
      >
        <div className="text-center mb-10">
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight">
            From blind spot to <span className="text-quantum">migration plan</span>
          </h2>
          <p className="mt-3 text-fg-muted">
            Four capabilities, one continuously updated view of your quantum posture.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {FEATURES.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.55, delay: i * 0.06 }}
              className="group relative overflow-hidden glass rounded-2xl p-5 lift"
            >
              <div
                className={`pointer-events-none absolute -inset-px rounded-2xl bg-gradient-to-b ${f.tint} opacity-0 transition-opacity group-hover:opacity-100`}
              />
              <div className="relative">
                <div className="grid place-items-center h-10 w-10 rounded-xl bg-white/5 border border-white/10 text-quantum-200">
                  <f.icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-base font-semibold text-fg">{f.title}</h3>
                <p className="mt-1.5 text-sm text-fg-muted leading-relaxed">
                  {f.body}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Metrics callouts */}
      <section
        id="metrics"
        className="relative z-10 mx-auto max-w-6xl px-6 pb-24"
      >
        <div className="glass rounded-3xl p-8 md:p-12 grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-10 items-center">
          <div className="md:col-span-1">
            <div className="inline-flex items-center gap-1.5 chip">
              <Sparkles className="h-3 w-3" /> Powered by AI
            </div>
            <h3 className="mt-3 text-2xl font-bold tracking-tight">
              Why the urgency is real.
            </h3>
            <p className="mt-2 text-sm text-fg-muted leading-relaxed">
              Adversaries are already recording today's encrypted traffic. A
              cryptographically relevant quantum computer doesn't have to exist
              today to break tomorrow's secrets.
            </p>
          </div>
          <div className="md:col-span-2 grid grid-cols-3 gap-4">
            <Metric value="13.6M" label="RSA-2048 certificates in active TLS use worldwide" />
            <Metric value="2030–35" label="Estimated arrival of a cryptographically relevant quantum computer" />
            <Metric value="100%" label="Long-lived secrets at risk under harvest-now-decrypt-later" />
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section id="cta" className="relative z-10 mx-auto max-w-3xl px-6 pb-24 text-center">
        <ShieldCheck className="mx-auto h-10 w-10 text-quantum-300" />
        <h2 className="mt-6 text-3xl md:text-4xl font-bold tracking-tight">
          Don't wait for quantum to arrive.
        </h2>
        <p className="mt-3 text-fg-muted">
          Map your entire cryptographic estate in under 60 seconds.
        </p>
        <Button size="lg" className="mt-7 px-7" onClick={startScan}>
          <ScanSearch className="h-4 w-4" />
          Start Quantum Scan
          <ArrowRight className="h-4 w-4" />
        </Button>
      </section>

      <footer className="relative z-10 border-t border-white/5 py-8 text-center text-xs text-fg-subtle">
        © {new Date().getFullYear()} CryptoAtlas · Demo build for Microsoft
        Security & Trustworthy Systems challenge
      </footer>
    </div>
  );
}

function AuroraBackdrop() {
  return (
    <>
      <div className="fixed inset-0 -z-20 bg-bg" />
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
        <motion.div
          className="aurora-blob"
          style={{
            top: "-15rem",
            left: "-10rem",
            background:
              "radial-gradient(closest-side, #7C3AED 0%, rgba(124,58,237,0) 70%)",
          }}
          animate={{ x: [0, 60, -40, 0], y: [0, 30, -20, 0] }}
          transition={{ duration: 22, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          className="aurora-blob"
          style={{
            top: "10rem",
            right: "-20rem",
            background:
              "radial-gradient(closest-side, #22D3EE 0%, rgba(34,211,238,0) 70%)",
            opacity: 0.45,
          }}
          animate={{ x: [0, -50, 30, 0], y: [0, 40, -10, 0] }}
          transition={{ duration: 26, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          className="aurora-blob"
          style={{
            bottom: "-25rem",
            left: "30%",
            background:
              "radial-gradient(closest-side, #A855F7 0%, rgba(168,85,247,0) 70%)",
            opacity: 0.5,
          }}
          animate={{ x: [0, 40, -30, 0], y: [0, -30, 20, 0] }}
          transition={{ duration: 30, repeat: Infinity, ease: "easeInOut" }}
        />
        <div className="absolute inset-0 grid-bg opacity-40" />
      </div>
    </>
  );
}

function LiveStatsRibbon() {
  return (
    <div className="mx-auto mt-12 grid max-w-3xl grid-cols-2 sm:grid-cols-4 gap-3">
      {[
        { v: "250", l: "assets in demo tenant" },
        { v: "78%", l: "quantum-vulnerable" },
        { v: "12", l: "critical risk" },
        { v: "ML-KEM", l: "primary migration target" },
      ].map((s, i) => (
        <motion.div
          key={s.l}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 + i * 0.07 }}
          className="glass rounded-xl px-4 py-3 text-left"
        >
          <div className="text-lg font-bold text-quantum">{s.v}</div>
          <div className="text-[11px] text-fg-muted leading-tight mt-0.5">
            {s.l}
          </div>
        </motion.div>
      ))}
    </div>
  );
}

function Metric({ value, label }: { value: string; label: string }) {
  return (
    <div className="rounded-xl border border-white/5 bg-white/[0.02] p-4">
      <div className="text-2xl md:text-3xl font-bold text-quantum tabular-nums">{value}</div>
      <div className="mt-1 text-[11px] text-fg-muted leading-snug">{label}</div>
    </div>
  );
}
