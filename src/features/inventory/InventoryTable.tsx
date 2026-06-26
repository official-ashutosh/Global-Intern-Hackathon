import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type SortingState,
  type ColumnFiltersState,
} from "@tanstack/react-table";
import {
  ArrowUpDown,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
} from "lucide-react";
import type { CryptoAsset } from "@/lib/risk-engine";
import { RiskBadge } from "./RiskBadge";
import { AlgorithmBadge } from "./AlgorithmBadge";
import { cn, daysUntil, fmtInt } from "@/lib/utils";

interface Props {
  data: CryptoAsset[];
  onOpenAsset: (id: string) => void;
  globalFilter: string;
  setGlobalFilter: (s: string) => void;
}

export function InventoryTable({
  data,
  onOpenAsset,
  globalFilter,
  setGlobalFilter,
}: Props) {
  const navigate = useNavigate();
  const [sorting, setSorting] = useState<SortingState>([
    { id: "risk", desc: true },
  ]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 12 });

  const columns = useMemo<ColumnDef<CryptoAsset>[]>(
    () => [
      {
        accessorKey: "subjectCN",
        header: "Subject",
        cell: (info) => {
          const a = info.row.original;
          return (
            <div className="min-w-0 max-w-[320px]">
              <div className="truncate text-[13px] font-semibold text-fg">
                {a.subjectCN}
              </div>
              <div className="mt-0.5 text-[10.5px] text-fg-subtle truncate">
                {a.type} · {a.team}
              </div>
            </div>
          );
        },
        size: 320,
      },
      {
        accessorKey: "keyAlgorithm",
        header: "Algorithm",
        cell: (info) => (
          <div className="flex items-center gap-1.5">
            <AlgorithmBadge algorithm={info.row.original.keyAlgorithm} />
            <span className="text-[10.5px] text-fg-subtle">
              {info.row.original.keySize}b
            </span>
          </div>
        ),
        size: 160,
      },
      {
        id: "risk",
        accessorFn: (a) => a.risk.score,
        sortingFn: (a, b) =>
          a.original.risk.score - b.original.risk.score,
        header: "Risk",
        cell: (info) => {
          const a = info.row.original;
          return (
            <div className="flex flex-col items-start gap-0.5">
              <RiskBadge level={a.risk.level} />
              <span className="text-[10.5px] text-fg-subtle tabular-nums">
                score {a.risk.score}
              </span>
            </div>
          );
        },
        size: 96,
      },
      {
        accessorKey: "environment",
        header: "Env",
        cell: (info) => (
          <span className="font-mono text-[10.5px] uppercase text-fg-muted">
            {info.row.original.environment}
          </span>
        ),
        size: 80,
      },
      {
        id: "expiresAt",
        accessorFn: (a) => a.expiresAt,
        header: "Expires",
        cell: (info) => {
          const a = info.row.original;
          const d = daysUntil(a.expiresAt);
          const tone =
            d < 0
              ? "text-risk-critical"
              : d < 30
                ? "text-risk-high"
                : d < 180
                  ? "text-risk-medium"
                  : "text-fg-muted";
          return (
            <span className={cn("text-xs tabular-nums", tone)}>
              {d < 0 ? `expired ${-d}d ago` : `in ${d}d`}
            </span>
          );
        },
        size: 110,
      },
      {
        accessorKey: "owner",
        header: "Owner",
        cell: (info) => (
          <span className="text-[12px] text-fg-muted">{info.row.original.owner}</span>
        ),
        size: 150,
      },
    ],
    []
  );

  const table = useReactTable({
    data,
    columns,
    state: { sorting, columnFilters, globalFilter, pagination },
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onGlobalFilterChange: setGlobalFilter,
    onPaginationChange: setPagination,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    globalFilterFn: (row, _, filterValue: string) => {
      const v = filterValue.toLowerCase().trim();
      if (!v) return true;
      const a = row.original;
      return (
        a.subjectCN.toLowerCase().includes(v) ||
        a.issuer.toLowerCase().includes(v) ||
        a.keyAlgorithm.toLowerCase().includes(v) ||
        a.team.toLowerCase().includes(v) ||
        a.owner.toLowerCase().includes(v) ||
        a.type.toLowerCase().includes(v) ||
        a.fingerprint.toLowerCase().includes(v)
      );
    },
  });

  return (
    <div className="glass rounded-2xl overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            {table.getHeaderGroups().map((hg) => (
              <tr key={hg.id} className="border-b border-white/5">
                {hg.headers.map((h) => {
                  const sorted = h.column.getIsSorted();
                  return (
                    <th
                      key={h.id}
                      className="px-4 py-3 text-left text-[10.5px] font-semibold uppercase tracking-wider text-fg-subtle whitespace-nowrap"
                      style={{ width: h.getSize() }}
                    >
                      {h.column.getCanSort() ? (
                        <button
                          onClick={h.column.getToggleSortingHandler()}
                          className="inline-flex items-center gap-1 hover:text-fg transition-colors"
                        >
                          {flexRender(h.column.columnDef.header, h.getContext())}
                          {sorted === "asc" ? (
                            <ChevronUp className="h-3 w-3" />
                          ) : sorted === "desc" ? (
                            <ChevronDown className="h-3 w-3" />
                          ) : (
                            <ArrowUpDown className="h-3 w-3 opacity-50" />
                          )}
                        </button>
                      ) : (
                        flexRender(h.column.columnDef.header, h.getContext())
                      )}
                    </th>
                  );
                })}
              </tr>
            ))}
          </thead>
          <tbody>
            {table.getRowModel().rows.length === 0 && (
              <tr>
                <td colSpan={columns.length} className="px-4 py-16 text-center text-fg-muted">
                  No assets match the current filters.
                </td>
              </tr>
            )}
            {table.getRowModel().rows.map((row) => (
              <tr
                key={row.id}
                onClick={() => {
                  onOpenAsset(row.original.id);
                  navigate(`/inventory/${row.original.id}`, { replace: true });
                }}
                className="group cursor-pointer border-b border-white/[0.04] hover:bg-white/[0.025] transition-colors"
              >
                {row.getVisibleCells().map((cell) => (
                  <td
                    key={cell.id}
                    className="px-4 py-2.5 align-middle"
                  >
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between gap-3 px-4 py-3 border-t border-white/5 text-xs text-fg-muted">
        <span>
          {fmtInt(table.getFilteredRowModel().rows.length)} of {fmtInt(data.length)} assets
        </span>
        <div className="flex items-center gap-1">
          <button
            onClick={() => table.previousPage()}
            disabled={!table.getCanPreviousPage()}
            className="grid place-items-center h-7 w-7 rounded border border-white/10 hover:bg-white/[0.05] disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </button>
          <span className="px-2 tabular-nums">
            {table.getState().pagination.pageIndex + 1} / {table.getPageCount() || 1}
          </span>
          <button
            onClick={() => table.nextPage()}
            disabled={!table.getCanNextPage()}
            className="grid place-items-center h-7 w-7 rounded border border-white/10 hover:bg-white/[0.05] disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
