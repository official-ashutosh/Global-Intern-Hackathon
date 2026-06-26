import { useMemo, useState, useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Sparkles } from "lucide-react";
import type { CryptoAsset } from "@/lib/risk-engine";

interface Props {
  assets: CryptoAsset[];
}

function buildInsights(assets: CryptoAsset[]): string[] {
  const out: string[] = [];
  const critical = assets.filter((a) => a.risk.level === "Critical");
  const internetCritical = critical.filter((a) => a.exposure === "internet");
  const tlsRsa = assets.filter(
    (a) => a.type === "TLS Certificate" && a.keyAlgorithm.startsWith("RSA")
  );
  const caRoots = assets.filter((a) => a.type === "CA Root");
  const caRsa = caRoots.filter((a) => a.keyAlgorithm.startsWith("RSA"));
  const expiringSoon = assets.filter((a) => {
    const d = new Date(a.expiresAt).getTime() - Date.now();
    return d < 90 * 86_400_000 && d > 0;
  });
  const kmsAssets = assets.filter((a) => a.type === "KMS Master Key");
  const restricted = assets.filter(
    (a) => a.dataClassification === "Restricted" && !a.risk.isPostQuantum
  );

  if (internetCritical.length) {
    out.push(
      `${internetCritical.length} internet-exposed assets are scoring Critical. These are your immediate HNDL targets — deploy hybrid TLS (X25519 + ML-KEM-768) at the next rotation window.`
    );
  }
  if (tlsRsa.length) {
    out.push(
      `${tlsRsa.length} TLS certificates still use RSA-family keys. They renew on average every 13 months — make ML-KEM your default in the next renewal cycle.`
    );
  }
  if (caRsa.length) {
    out.push(
      `${caRsa.length} of ${caRoots.length} root CAs use RSA. Roots have decade-long validity, so they are the longest-tailed HNDL risk — prioritise SLH-DSA-128s for long-lived roots.`
    );
  }
  if (expiringSoon.length) {
    out.push(
      `${expiringSoon.length} assets expire within 90 days. Every one of these is a free migration opportunity at zero rotation overhead.`
    );
  }
  if (kmsAssets.length) {
    const pqKms = kmsAssets.filter((a) => a.risk.isPostQuantum).length;
    out.push(
      `${pqKms} of ${kmsAssets.length} KMS master keys are post-quantum — your wrapping layer is the lever for protecting everything beneath it.`
    );
  }
  if (restricted.length) {
    out.push(
      `${restricted.length} Restricted-classification assets remain on classical algorithms. Long-term sensitivity makes these your highest-value harvest targets.`
    );
  }
  return out.length ? out : ["Your cryptographic posture is exemplary — keep monitoring NIST PQC updates."];
}

export function AiInsightCard({ assets }: Props) {
  const insights = useMemo(() => buildInsights(assets), [assets]);
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setIdx((i) => (i + 1) % insights.length), 6500);
    return () => clearInterval(t);
  }, [insights.length]);

  return (
    <div className="glass relative overflow-hidden rounded-2xl p-5">
      <div
        className="pointer-events-none absolute -top-12 -right-12 h-48 w-48 rounded-full blur-3xl opacity-40"
        style={{
          background:
            "radial-gradient(closest-side, rgba(168,85,247,0.7), rgba(168,85,247,0) 70%)",
        }}
      />
      <div className="relative flex items-start gap-3">
        <div className="grid place-items-center h-9 w-9 rounded-xl bg-quantum-gradient text-white shrink-0 shadow-glow">
          <Sparkles className="h-4 w-4" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="text-[10.5px] font-bold uppercase tracking-wider text-quantum-200">
              CryptoAtlas AI insight
            </span>
            <span className="text-[10.5px] text-fg-subtle">
              · auto-refreshing
            </span>
          </div>
          <AnimatePresence mode="wait">
            <motion.p
              key={idx}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.45 }}
              className="mt-2 text-sm text-fg leading-relaxed"
            >
              {insights[idx]}
            </motion.p>
          </AnimatePresence>
          <div className="mt-3 flex items-center gap-1.5">
            {insights.map((_, i) => (
              <span
                key={i}
                className={`h-1 rounded-full transition-all duration-300 ${
                  i === idx ? "w-6 bg-quantum-300" : "w-1.5 bg-white/15"
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
