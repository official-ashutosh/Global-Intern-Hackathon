import { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { getAllAssets } from "@/data/mock-assets";
import { InventoryTable } from "@/features/inventory/InventoryTable";
import {
  InventoryFilters,
  type InventoryFilterValue,
} from "@/features/inventory/InventoryFilters";
import { AssetDetailDrawer } from "@/features/asset/AssetDetailDrawer";
import { useAppStore } from "@/store/app-store";

export function InventoryPage() {
  const allAssets = useMemo(() => getAllAssets(), []);
  const { id } = useParams();
  const [selectedId, setSelectedId] = useState<string | null>(id ?? null);
  const [filters, setFilters] = useState<InventoryFilterValue>({
    search: "",
    type: null,
    environment: null,
  });
  const { riskFilter, algorithmFilter } = useAppStore();

  // Sync URL param → state
  useEffect(() => {
    setSelectedId(id ?? null);
  }, [id]);

  const data = useMemo(() => {
    return allAssets.filter((a) => {
      if (filters.type && a.type !== filters.type) return false;
      if (filters.environment && a.environment !== filters.environment) return false;
      if (riskFilter && a.risk.level !== riskFilter) return false;
      if (algorithmFilter) {
        // Match either the exact alg or the family name displayed in the donut
        if (
          a.keyAlgorithm !== algorithmFilter &&
          !a.keyAlgorithm.startsWith(algorithmFilter.split("-")[0]!)
        ) {
          // Tighten: only match family for PQC short names
          if (
            algorithmFilter === "ML-KEM" &&
            a.keyAlgorithm.startsWith("ML-KEM")
          ) {
            // match
          } else if (
            algorithmFilter === "ML-DSA" &&
            a.keyAlgorithm.startsWith("ML-DSA")
          ) {
            // match
          } else if (
            algorithmFilter === "SLH-DSA" &&
            a.keyAlgorithm.startsWith("SLH-DSA")
          ) {
            // match
          } else if (a.keyAlgorithm !== algorithmFilter) {
            return false;
          }
        }
      }
      return true;
    });
  }, [allAssets, filters, riskFilter, algorithmFilter]);

  return (
    <div className="px-6 lg:px-8 py-6 space-y-5 max-w-[1700px] mx-auto">
      <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-3xl font-bold tracking-tight">Cryptographic inventory</h1>
        <p className="text-sm text-fg-muted mt-1">
          Every certificate, key, and exchange — continuously enumerated and
          scored.
        </p>
      </motion.div>

      <InventoryFilters value={filters} onChange={setFilters} />

      <InventoryTable
        data={data}
        onOpenAsset={setSelectedId}
        globalFilter={filters.search}
        setGlobalFilter={(s) => setFilters({ ...filters, search: s })}
      />

      <AssetDetailDrawer assetId={selectedId} onClose={() => setSelectedId(null)} />
    </div>
  );
}
