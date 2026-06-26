import { useEffect, useRef, useState } from "react";
import { Sparkles, Loader2, RefreshCw, Square } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Markdown } from "@/components/Markdown";
import { streamClassify, streamRoadmap, type StreamHandle } from "@/lib/ai-client";

interface AsyncAiCardProps {
  title: string;
  hint?: string;
  endpoint: "classify" | "roadmap";
  assetId: string;
}

export function AsyncAiCard({ title, hint, endpoint, assetId }: AsyncAiCardProps) {
  const [content, setContent] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">(
    "idle"
  );
  const handleRef = useRef<StreamHandle | null>(null);

  const start = () => {
    setContent("");
    setStatus("loading");
    handleRef.current?.abort();
    const fn = endpoint === "classify" ? streamClassify : streamRoadmap;
    handleRef.current = fn(
      assetId,
      (t) => setContent((c) => c + t),
      () => setStatus("done"),
      (e) => {
        console.error(e);
        setStatus("error");
      }
    );
  };

  useEffect(() => {
    start();
    return () => handleRef.current?.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [assetId, endpoint]);

  return (
    <div className="glass rounded-2xl p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="grid place-items-center h-8 w-8 rounded-lg bg-quantum-gradient text-white shrink-0 shadow-glow">
            <Sparkles className="h-4 w-4" />
          </div>
          <div>
            <div className="text-sm font-semibold text-fg">{title}</div>
            {hint && (
              <div className="text-[11px] text-fg-muted">{hint}</div>
            )}
          </div>
        </div>
        <div className="flex items-center gap-1">
          {status === "loading" ? (
            <Button
              size="sm"
              variant="ghost"
              onClick={() => handleRef.current?.abort()}
            >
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

      <div className="mt-4">
        {status === "loading" && content.length === 0 && (
          <div className="flex items-center gap-2 text-xs text-fg-muted">
            <Loader2 className="h-3.5 w-3.5 animate-spin text-quantum-300" />
            CryptoAtlas AI is reasoning over this asset…
          </div>
        )}
        {status === "error" && (
          <div className="text-xs text-risk-critical">
            AI service unavailable. <button onClick={start} className="underline">Retry</button>
          </div>
        )}
        {content && (
          <>
            <Markdown>{content}</Markdown>
            {status === "loading" && (
              <span className="inline-block h-3 w-1.5 bg-quantum-300 align-middle ml-0.5 animate-pulse" />
            )}
          </>
        )}
      </div>
    </div>
  );
}
