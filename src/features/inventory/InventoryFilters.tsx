import { Search, X, Filter } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  ASSET_TYPES,
  ENVIRONMENTS,
  type AssetType,
  type Environment,
} from "@/data/algorithms";
import { useAppStore } from "@/store/app-store";
import { cn } from "@/lib/utils";

export interface InventoryFilterValue {
  search: string;
  type: AssetType | null;
  environment: Environment | null;
}

interface Props {
  value: InventoryFilterValue;
  onChange: (v: InventoryFilterValue) => void;
}

export function InventoryFilters({ value, onChange }: Props) {
  const { riskFilter, algorithmFilter, setRiskFilter, setAlgorithmFilter } =
    useAppStore();
  const has =
    value.search ||
    value.type ||
    value.environment ||
    riskFilter ||
    algorithmFilter;

  return (
    <div className="glass rounded-2xl p-4">
      <div className="flex items-center gap-2 flex-wrap">
        <div className="relative flex-1 min-w-[260px]">
          <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-fg-subtle" />
          <Input
            value={value.search}
            onChange={(e) => onChange({ ...value, search: e.target.value })}
            placeholder="Search subject, issuer, algorithm, fingerprint, owner…"
            className="pl-9"
          />
        </div>

        <Select
          label="Type"
          value={value.type}
          onChange={(v) => onChange({ ...value, type: v as AssetType | null })}
          options={ASSET_TYPES as readonly string[]}
        />

        <Select
          label="Environment"
          value={value.environment}
          onChange={(v) =>
            onChange({ ...value, environment: v as Environment | null })
          }
          options={ENVIRONMENTS as readonly string[]}
        />

        {has && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              onChange({ search: "", type: null, environment: null });
              setRiskFilter(null);
              setAlgorithmFilter(null);
            }}
          >
            <X className="h-3 w-3" />
            Clear
          </Button>
        )}
      </div>

      {(riskFilter || algorithmFilter || value.type || value.environment) && (
        <div className="mt-3 flex items-center gap-1.5 flex-wrap text-[11px]">
          <Filter className="h-3 w-3 text-fg-subtle" />
          <span className="text-fg-subtle">Filtered by</span>
          {value.type && (
            <Chip onClear={() => onChange({ ...value, type: null })}>
              type:{value.type}
            </Chip>
          )}
          {value.environment && (
            <Chip onClear={() => onChange({ ...value, environment: null })}>
              env:{value.environment}
            </Chip>
          )}
          {riskFilter && (
            <Chip onClear={() => setRiskFilter(null)} tone="critical">
              risk:{riskFilter}
            </Chip>
          )}
          {algorithmFilter && (
            <Chip onClear={() => setAlgorithmFilter(null)} tone="quantum">
              algo:{algorithmFilter}
            </Chip>
          )}
        </div>
      )}
    </div>
  );
}

function Select({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string | null;
  onChange: (v: string | null) => void;
  options: readonly string[];
}) {
  return (
    <div className="relative">
      <select
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value || null)}
        className={cn(
          "h-10 appearance-none rounded-lg border border-white/10 bg-white/[0.03] pl-3 pr-8 text-sm text-fg outline-none transition-colors hover:bg-white/[0.05] focus:border-quantum-400/40 focus:ring-2 focus:ring-quantum-400/20",
          !value && "text-fg-muted"
        )}
      >
        <option value="" className="bg-bg-elevated">
          All {label.toLowerCase()}s
        </option>
        {options.map((o) => (
          <option key={o} value={o} className="bg-bg-elevated">
            {o}
          </option>
        ))}
      </select>
      <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-fg-subtle">
        ▾
      </span>
    </div>
  );
}

function Chip({
  children,
  onClear,
  tone = "default",
}: {
  children: React.ReactNode;
  onClear: () => void;
  tone?: "default" | "critical" | "quantum";
}) {
  const variant =
    tone === "critical" ? "critical" : tone === "quantum" ? "quantum" : "default";
  return (
    <Badge
      variant={variant as any}
      className="cursor-pointer pr-1 normal-case font-mono"
      onClick={onClear}
    >
      {children}
      <X className="h-3 w-3 ml-0.5 opacity-70" />
    </Badge>
  );
}
