import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Sparkles, Loader2, Printer, Copy, Download, RefreshCw, Check, Square } from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
  DialogHeader,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Markdown } from "@/components/Markdown";
import { useAppStore } from "@/store/app-store";
import { streamReport, type StreamHandle } from "@/lib/ai-client";
import { fmtDate } from "@/lib/utils";
import { BrandMark } from "@/features/shell/Sidebar";

export function ExecutiveReportModal() {
  const { reportOpen, setReportOpen } = useAppStore();
  const [content, setContent] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [copied, setCopied] = useState(false);
  const handleRef = useRef<StreamHandle | null>(null);
  const printRef = useRef<HTMLDivElement>(null);

  const start = () => {
    handleRef.current?.abort();
    setContent("");
    setStatus("loading");
    handleRef.current = streamReport(
      null,
      (t) => setContent((c) => c + t),
      () => setStatus("done"),
      (e) => {
        console.error(e);
        setStatus("error");
      }
    );
  };

  useEffect(() => {
    if (reportOpen && !content) {
      start();
    }
    if (!reportOpen) {
      handleRef.current?.abort();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reportOpen]);

  const stop = () => {
    handleRef.current?.abort();
    setStatus("done");
  };

  const onCopy = async () => {
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      toast.success("Report copied to clipboard");
      setTimeout(() => setCopied(false), 1500);
    } catch {
      toast.error("Clipboard unavailable");
    }
  };

  const onDownload = () => {
    const blob = new Blob([content], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `cryptoatlas-executive-report-${new Date()
      .toISOString()
      .slice(0, 10)}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success("Report downloaded");
  };

  const onPrint = () => {
    document.body.classList.add("printing-report");
    setTimeout(() => {
      window.print();
      document.body.classList.remove("printing-report");
    }, 80);
  };

  return (
    <Dialog open={reportOpen} onOpenChange={setReportOpen}>
      <DialogContent className="!max-w-3xl !p-0 max-h-[90vh] flex flex-col">
        <DialogHeader className="px-6 pt-6 pb-4 border-b border-white/5 no-print">
          <div className="flex items-start gap-3">
            <div className="grid place-items-center h-10 w-10 rounded-xl bg-quantum-gradient shadow-glow shrink-0">
              <Sparkles className="h-4.5 w-4.5 text-white" />
            </div>
            <div className="flex-1 min-w-0">
              <DialogTitle className="text-base">Executive Briefing</DialogTitle>
              <DialogDescription className="text-[11.5px] mt-0.5">
                Board-ready one-pager, generated live from your tenant inventory · {fmtDate(new Date())}
              </DialogDescription>
            </div>
            <div className="flex items-center gap-1.5">
              {status === "loading" ? (
                <Button size="sm" variant="ghost" onClick={stop}>
                  <Square className="h-3 w-3" />
                  Stop
                </Button>
              ) : (
                <Button size="sm" variant="ghost" onClick={start}>
                  <RefreshCw className="h-3 w-3" />
                  Regenerate
                </Button>
              )}
            </div>
          </div>
        </DialogHeader>

        {/* Streamed report body */}
        <div className="flex-1 overflow-y-auto px-6 py-5 report-print" ref={printRef}>
          {/* Print-only header */}
          <div className="hidden print:block mb-6 pb-4 border-b border-black/10">
            <div className="flex items-center gap-2">
              <BrandMark />
            </div>
            <div className="text-xs text-fg-muted mt-1">
              Confidential · prepared {fmtDate(new Date())} by CryptoAtlas AI
            </div>
          </div>

          {status === "loading" && content.length === 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex items-center gap-3 text-sm text-fg-muted py-8 justify-center"
            >
              <Loader2 className="h-4 w-4 animate-spin text-quantum-300" />
              Compiling tenant snapshot…
            </motion.div>
          )}
          {status === "error" && (
            <div className="rounded-xl border border-risk-critical/30 bg-risk-critical/10 p-4 text-sm text-risk-critical">
              The report stream was interrupted. <button onClick={start} className="underline ml-1">Retry</button>
            </div>
          )}
          {content && (
            <article className="report-body">
              <Markdown>{content}</Markdown>
              {status === "loading" && (
                <span className="inline-block h-3 w-1.5 bg-quantum-300 align-middle ml-0.5 animate-pulse" />
              )}
            </article>
          )}
        </div>

        {/* Action footer */}
        <div className="border-t border-white/5 bg-bg/40 px-6 py-3 flex items-center justify-between gap-2 no-print">
          <div className="text-[11px] text-fg-subtle flex items-center gap-2">
            {status === "loading" ? (
              <>
                <Loader2 className="h-3 w-3 animate-spin text-quantum-300" />
                Streaming…
              </>
            ) : status === "done" ? (
              <>
                <Check className="h-3 w-3 text-risk-low" />
                Report ready
              </>
            ) : (
              <>—</>
            )}
          </div>
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="ghost"
              onClick={onCopy}
              disabled={!content || status === "loading"}
            >
              {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
              {copied ? "Copied" : "Copy"}
            </Button>
            <Button
              size="sm"
              variant="secondary"
              onClick={onDownload}
              disabled={!content || status === "loading"}
            >
              <Download className="h-3 w-3" />
              Markdown
            </Button>
            <Button size="sm" onClick={onPrint} disabled={!content || status === "loading"}>
              <Printer className="h-3 w-3" />
              Print to PDF
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
