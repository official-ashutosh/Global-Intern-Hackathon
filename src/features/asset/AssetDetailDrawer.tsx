import { useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Copy, FileText, KeyRound, Lock, ShieldCheck, ArrowRight } from "lucide-react";
import { toast } from "sonner";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetBody,
  SheetFooter,
} from "@/components/ui/sheet";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { findAsset } from "@/data/mock-assets";
import { RiskBadge } from "@/features/inventory/RiskBadge";
import { AlgorithmBadge } from "@/features/inventory/AlgorithmBadge";
import { ALGORITHMS } from "@/data/algorithms";
import {
  cn,
  fmtDate,
  fromNow,
  daysUntil,
  shortHash,
} from "@/lib/utils";
import { AsyncAiCard } from "./AsyncAiCard";

interface Props {
  assetId: string | null;
  onClose: () => void;
}

export function AssetDetailDrawer({ assetId, onClose }: Props) {
  const navigate = useNavigate();
  const open = !!assetId;
  const asset = useMemo(() => (assetId ? findAsset(assetId) : null), [assetId]);

  // Restore URL when drawer closes (for /inventory/:id deep-links)
  useEffect(() => {
    if (!open && window.location.pathname.startsWith("/inventory/")) {
      navigate("/inventory", { replace: true });
    }
  }, [open, navigate]);

  return (
    <Sheet open={open} onOpenChange={(o) => !o && onClose()}>
      <SheetContent width="720px" className="!p-0">
        {asset ? (
          <>
            <SheetHeader>
              <div className="flex items-start gap-3">
                <div className="grid place-items-center h-10 w-10 rounded-xl border border-white/10 bg-white/[0.04] text-fg-muted shrink-0">
                  <AssetIcon type={asset.type} />
                </div>
                <div className="min-w-0 flex-1">
                  <SheetTitle className="truncate">{asset.subjectCN}</SheetTitle>
                  <SheetDescription className="flex items-center gap-2 flex-wrap mt-1.5">
                    <Badge variant="outline" className="font-mono">{asset.type}</Badge>
                    <Badge variant="outline" className="font-mono normal-case tracking-normal">
                      env:{asset.environment}
                    </Badge>
                    <Badge variant="outline" className="font-mono normal-case tracking-normal">
                      exposure:{asset.exposure}
                    </Badge>
                    <Badge variant="outline" className="font-mono normal-case tracking-normal">
                      {asset.dataClassification}
                    </Badge>
                  </SheetDescription>
                </div>
                <RiskBadge level={asset.risk.level} pulse />
              </div>
            </SheetHeader>

            <SheetBody className="!p-0">
              <Tabs defaultValue="overview" className="flex flex-col h-full">
                <div className="px-6 pt-4">
                  <TabsList>
                    <TabsTrigger value="overview">Overview</TabsTrigger>
                    <TabsTrigger value="risk">Risk · AI</TabsTrigger>
                    <TabsTrigger value="migration">Migration · AI</TabsTrigger>
                    <TabsTrigger value="usage">Usage</TabsTrigger>
                  </TabsList>
                </div>

                <div className="px-6 pb-6 overflow-y-auto">
                  <TabsContent value="overview">
                    <OverviewTab asset={asset} />
                  </TabsContent>
                  <TabsContent value="risk">
                    <RiskTab asset={asset} />
                  </TabsContent>
                  <TabsContent value="migration">
                    <MigrationTab asset={asset} />
                  </TabsContent>
                  <TabsContent value="usage">
                    <UsageTab asset={asset} />
                  </TabsContent>
                </div>
              </Tabs>
            </SheetBody>

            <SheetFooter>
              <Button variant="secondary" size="sm" onClick={onClose}>
                Close
              </Button>
              <Button size="sm">
                <ShieldCheck className="h-3.5 w-3.5" />
                Add to migration roadmap
              </Button>
            </SheetFooter>
          </>
        ) : null}
      </SheetContent>
    </Sheet>
  );
}

function AssetIcon({ type }: { type: string }) {
  if (type.includes("Key") || type.includes("SSH")) return <KeyRound className="h-5 w-5" />;
  if (type.includes("VPN") || type.includes("KMS")) return <Lock className="h-5 w-5" />;
  return <FileText className="h-5 w-5" />;
}

function OverviewTab({ asset }: { asset: NonNullable<ReturnType<typeof findAsset>> }) {
  const d = daysUntil(asset.expiresAt);
  return (
    <div className="space-y-4 pt-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <Field label="Issuer" value={asset.issuer} />
        <Field label="Subject Common Name" value={asset.subjectCN} mono />
        <Field label="Key algorithm">
          <div className="flex items-center gap-2">
            <AlgorithmBadge algorithm={asset.keyAlgorithm} />
            <span className="text-xs text-fg-muted tabular-nums">
              {asset.keySize} bits
            </span>
          </div>
        </Field>
        <Field label="Signature algorithm" value={asset.signatureAlgorithm} mono />
        <Field label="Issued" value={fmtDate(asset.issuedAt)} />
        <Field
          label="Expires"
          value={`${fmtDate(asset.expiresAt)} · ${d < 0 ? `expired ${-d}d ago` : `in ${d}d`}`}
          tone={d < 30 ? "warn" : "default"}
        />
        <Field label="Team owner" value={`${asset.team} · ${asset.owner}`} />
        <Field label="Last audit" value={fromNow(asset.lastAudit)} />
      </div>

      <Section title="Fingerprint (SHA-256)">
        <div className="flex items-center gap-2 rounded-lg border border-white/5 bg-white/[0.02] px-3 py-2">
          <span className="font-mono text-[11px] text-fg-muted truncate flex-1">
            {asset.fingerprint}
          </span>
          <button
            onClick={() => {
              navigator.clipboard.writeText(asset.fingerprint);
              toast.success("Fingerprint copied");
            }}
            className="grid place-items-center h-6 w-6 rounded text-fg-muted hover:text-fg hover:bg-white/[0.05] transition-colors"
          >
            <Copy className="h-3 w-3" />
          </button>
        </div>
      </Section>

      {asset.san.length > 0 && (
        <Section title="Subject Alternative Names">
          <div className="flex flex-wrap gap-1.5">
            {asset.san.map((s) => (
              <Badge key={s} variant="outline" className="font-mono normal-case tracking-normal">
                {s}
              </Badge>
            ))}
          </div>
        </Section>
      )}

      <Section title="Usage">
        <div className="flex flex-wrap gap-1.5">
          {asset.usage.map((u) => (
            <Badge key={u} variant="outline" className="normal-case tracking-normal">
              {u}
            </Badge>
          ))}
        </div>
      </Section>
    </div>
  );
}

function RiskTab({ asset }: { asset: NonNullable<ReturnType<typeof findAsset>> }) {
  return (
    <div className="space-y-4 pt-4">
      <div className="glass rounded-2xl p-5">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-[10.5px] font-semibold uppercase tracking-wider text-fg-subtle">
              Composite risk score
            </div>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="text-4xl font-extrabold tabular-nums text-fg">
                {asset.risk.score}
              </span>
              <span className="text-sm text-fg-muted">/ 100</span>
            </div>
          </div>
          <RiskBadge level={asset.risk.level} pulse />
        </div>
        <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.05]">
          <div
            className="h-full rounded-full"
            style={{
              width: `${asset.risk.score}%`,
              background: gradFor(asset.risk.score),
            }}
          />
        </div>

        <ul className="mt-4 space-y-2">
          {asset.risk.factors.map((f) => (
            <li
              key={f.label}
              className="flex items-start justify-between gap-3 rounded-lg border border-white/5 bg-white/[0.02] px-3 py-2.5"
            >
              <div className="min-w-0 flex-1">
                <div className="text-[12.5px] font-semibold text-fg">{f.label}</div>
                <div className="text-[11px] text-fg-muted leading-snug mt-0.5">
                  {f.detail}
                </div>
              </div>
              <div
                className={cn(
                  "shrink-0 text-xs font-bold tabular-nums",
                  f.points >= 30
                    ? "text-risk-critical"
                    : f.points >= 15
                      ? "text-risk-high"
                      : f.points >= 5
                        ? "text-risk-medium"
                        : "text-fg-muted"
                )}
              >
                +{f.points}
              </div>
            </li>
          ))}
        </ul>
      </div>

      <AsyncAiCard
        title="Why this asset is risky"
        hint="Plain-English AI explanation of the quantum threat for this specific asset"
        endpoint="classify"
        assetId={asset.id}
      />
    </div>
  );
}

function MigrationTab({ asset }: { asset: NonNullable<ReturnType<typeof findAsset>> }) {
  const target = ALGORITHMS[asset.risk.targetAlgorithm];
  return (
    <div className="space-y-4 pt-4">
      <div className="glass rounded-2xl p-5">
        <div className="text-[10.5px] font-semibold uppercase tracking-wider text-fg-subtle">
          Recommended migration target
        </div>
        <div className="mt-3 flex items-center gap-3">
          <AlgorithmBadge algorithm={asset.keyAlgorithm} />
          <ArrowRight className="h-4 w-4 text-fg-subtle" />
          <AlgorithmBadge algorithm={asset.risk.targetAlgorithm} />
        </div>
        {target && (
          <div className="mt-3 text-xs text-fg-muted leading-relaxed">
            {target.notes}
          </div>
        )}
        <div className="mt-3 grid grid-cols-2 gap-2 text-[11px]">
          <Pill label="Standard" value={pqStandard(asset.risk.targetAlgorithm)} />
          <Pill label="Effort" value={effortFor(asset)} />
          <Pill label="Window" value={`${Math.max(0, daysUntil(asset.expiresAt))}d` } />
          <Pill label="Strategy" value="Hybrid → PQC" />
        </div>
      </div>

      <AsyncAiCard
        title="Personalized migration plan"
        hint="Step-by-step AI-generated roadmap for this asset"
        endpoint="roadmap"
        assetId={asset.id}
      />
    </div>
  );
}

function UsageTab({ asset }: { asset: NonNullable<ReturnType<typeof findAsset>> }) {
  return (
    <div className="space-y-4 pt-4">
      <Section title="Where this asset is used">
        <p className="text-xs text-fg-muted leading-relaxed">
          {asset.location}. Discovered via {asset.issuer.includes("KMS") ? "cloud KMS inventory" : "telemetry correlation"} on {fmtDate(asset.lastAudit)}.
        </p>
      </Section>

      <Section title="Dependency hints">
        <ul className="space-y-1.5 text-xs text-fg-muted">
          <li className="flex items-center gap-2"><span className="text-quantum-300">→</span> Trust chain: {asset.issuer}</li>
          <li className="flex items-center gap-2"><span className="text-quantum-300">→</span> Owning team: {asset.team}</li>
          <li className="flex items-center gap-2"><span className="text-quantum-300">→</span> Environment: {asset.environment}</li>
          {asset.san.length > 0 && (
            <li className="flex items-center gap-2"><span className="text-quantum-300">→</span> Serves: {asset.san.join(", ")}</li>
          )}
        </ul>
      </Section>

      <Section title="Lifecycle history">
        <ol className="border-l border-white/10 pl-4 space-y-3 text-xs">
          <TimelineEvent date={asset.issuedAt} title="Asset issued" />
          <TimelineEvent date={asset.lastAudit} title="Last automated audit" detail="Risk recomputed by CryptoAtlas" />
          <TimelineEvent date={new Date().toISOString()} title={`Currently scored ${asset.risk.score}/100 (${asset.risk.level})`} detail="Live evaluation" highlight />
          <TimelineEvent date={asset.expiresAt} title="Scheduled expiration" detail="Migration opportunity" />
        </ol>
      </Section>
    </div>
  );
}

// ── tiny presentational helpers ───────────────────────────────────
function Field({
  label,
  value,
  mono,
  tone = "default",
  children,
}: {
  label: string;
  value?: string;
  mono?: boolean;
  tone?: "default" | "warn";
  children?: React.ReactNode;
}) {
  return (
    <div className="rounded-lg border border-white/5 bg-white/[0.02] px-3 py-2">
      <div className="text-[10px] font-semibold uppercase tracking-wider text-fg-subtle">
        {label}
      </div>
      <div
        className={cn(
          "mt-0.5 text-[12.5px] leading-snug truncate",
          tone === "warn" ? "text-risk-high" : "text-fg",
          mono && "font-mono"
        )}
      >
        {children ?? value}
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="text-[10.5px] font-semibold uppercase tracking-wider text-fg-subtle">
        {title}
      </div>
      <div className="mt-2">{children}</div>
    </div>
  );
}

function Pill({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-white/5 bg-white/[0.02] px-3 py-2">
      <div className="text-[10px] uppercase tracking-wider text-fg-subtle">{label}</div>
      <div className="text-xs font-semibold text-fg mt-0.5">{value}</div>
    </div>
  );
}

function pqStandard(algo: string): string {
  if (algo.startsWith("ML-KEM")) return "NIST FIPS 203";
  if (algo.startsWith("ML-DSA")) return "NIST FIPS 204";
  if (algo.startsWith("SLH-DSA")) return "NIST FIPS 205";
  if (algo.startsWith("AES")) return "NIST FIPS 197";
  return "—";
}

function effortFor(a: NonNullable<ReturnType<typeof findAsset>>): string {
  if (a.type === "CA Root") return "Large (multi-quarter)";
  if (a.type === "CA Intermediate" || a.type === "KMS Master Key") return "Medium";
  if (a.type === "TLS Certificate" || a.type === "JWT Signing Key") return "Small (≤1 sprint)";
  return "Medium";
}

function gradFor(score: number) {
  if (score >= 81) return "linear-gradient(90deg, #F97316, #F43F5E)";
  if (score >= 61) return "linear-gradient(90deg, #EAB308, #F97316)";
  if (score >= 41) return "linear-gradient(90deg, #22C55E, #EAB308)";
  return "linear-gradient(90deg, #06B6D4, #22C55E)";
}

function TimelineEvent({
  date,
  title,
  detail,
  highlight,
}: {
  date: string;
  title: string;
  detail?: string;
  highlight?: boolean;
}) {
  return (
    <li className="relative">
      <span
        className={cn(
          "absolute -left-[19px] top-1.5 h-2.5 w-2.5 rounded-full",
          highlight
            ? "bg-quantum-400 ring-4 ring-quantum-400/20"
            : "bg-white/15"
        )}
      />
      <div className="text-[12.5px] font-semibold text-fg">{title}</div>
      {detail && (
        <div className="text-[11px] text-fg-muted leading-snug">{detail}</div>
      )}
      <div className="text-[10.5px] text-fg-subtle mt-0.5">{fmtDate(date)}</div>
    </li>
  );
}
