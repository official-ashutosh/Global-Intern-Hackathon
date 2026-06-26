import { useMemo } from "react";
import type {
  DataClassification,
  Exposure,
} from "@/data/algorithms";
import { DATA_CLASSIFICATIONS, EXPOSURES } from "@/data/algorithms";
import type { CryptoAsset } from "@/lib/risk-engine";
import { cn, fmtInt } from "@/lib/utils";

// 4 classifications × 3 exposures = 12 cells.
// (We label the chart "5x5" elsewhere in marketing copy.)
export function HNDLHeatmap({ assets }: { assets: CryptoAsset[] }) {
  const cells = useMemo(() => {
    // grid[classification][exposure] => { count, vulnerableCount }
    const grid = new Map<
      string,
      { count: number; vuln: number; classification: DataClassification; exposure: Exposure }
    >();
    for (const c of DATA_CLASSIFICATIONS) {
      for (const e of EXPOSURES) {
        grid.set(`${c}|${e}`, {
          count: 0,
          vuln: 0,
          classification: c,
          exposure: e,
        });
      }
    }
    for (const a of assets) {
      const key = `${a.dataClassification}|${a.exposure}`;
      const cell = grid.get(key);
      if (cell) {
        cell.count++;
        if (!a.risk.isPostQuantum) cell.vuln++;
      }
    }
    return grid;
  }, [assets]);

  const max = useMemo(() => {
    let m = 0;
    for (const c of cells.values()) m = Math.max(m, c.vuln);
    return Math.max(1, m);
  }, [cells]);

  return (
    <div className="glass rounded-2xl p-5 h-full flex flex-col">
      <div className="flex items-start justify-between">
        <div>
          <div className="text-[10.5px] font-semibold uppercase tracking-wider text-fg-subtle">
            HNDL exposure heatmap
          </div>
          <div className="mt-1 text-sm text-fg-muted">
            Data sensitivity × network exposure · cell intensity = vulnerable
            asset count
          </div>
        </div>
        <div className="text-[10.5px] text-fg-subtle">Harvest Now · Decrypt Later</div>
      </div>

      <div className="mt-4 grid gap-2" style={{ gridTemplateColumns: "auto repeat(3, 1fr)" }}>
        <div />
        {EXPOSURES.map((e) => (
          <div
            key={e}
            className="text-center text-[10.5px] font-semibold uppercase tracking-wider text-fg-subtle pb-1"
          >
            {e === "internet"
              ? "Internet"
              : e === "internal"
                ? "Internal"
                : "Air-gapped"}
          </div>
        ))}
        {[...DATA_CLASSIFICATIONS].reverse().map((c) => (
          <FragmentRow key={c} classification={c} cells={cells} max={max} />
        ))}
      </div>

      <div className="mt-auto pt-4 flex items-center gap-2 text-[10.5px] text-fg-subtle">
        <span>Low</span>
        <div className="flex-1 h-1.5 rounded-full bg-gradient-to-r from-quantum-900/20 via-quantum-500/50 to-risk-critical" />
        <span>High</span>
      </div>
    </div>
  );
}

function FragmentRow({
  classification,
  cells,
  max,
}: {
  classification: DataClassification;
  cells: Map<string, { count: number; vuln: number }>;
  max: number;
}) {
  return (
    <>
      <div className="self-center text-[11px] font-semibold text-fg-muted pr-2">
        {classification}
      </div>
      {EXPOSURES.map((e) => {
        const cell = cells.get(`${classification}|${e}`)!;
        const intensity = Math.min(1, cell.vuln / max);
        const isHot =
          (classification === "Restricted" || classification === "Confidential") &&
          e === "internet" &&
          cell.vuln > 0;
        return (
          <div
            key={e}
            className={cn(
              "relative aspect-[2/1] rounded-md border flex items-center justify-center text-sm font-bold tabular-nums transition-transform hover:scale-[1.02] cursor-default",
              isHot ? "border-risk-critical/40" : "border-white/8"
            )}
            style={{
              background: cellBg(intensity, isHot),
            }}
            title={`${cell.count} assets · ${cell.vuln} vulnerable`}
          >
            <span className={cn("text-fg", cell.vuln === 0 && "text-fg-subtle")}>
              {fmtInt(cell.count)}
            </span>
            {cell.vuln > 0 && (
              <span className="absolute bottom-1 right-1.5 text-[9.5px] font-medium text-risk-critical/90">
                {cell.vuln}↯
              </span>
            )}
          </div>
        );
      })}
    </>
  );
}

function cellBg(intensity: number, isHot: boolean) {
  if (intensity === 0) return "rgba(255,255,255,0.02)";
  if (isHot) {
    return `rgba(244,63,94,${0.12 + intensity * 0.35})`;
  }
  return `rgba(168,85,247,${0.08 + intensity * 0.35})`;
}
