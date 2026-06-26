import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Sparkles, Square, Trash2, Bot, User, Loader2 } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Markdown } from "@/components/Markdown";
import { useAppStore } from "@/store/app-store";
import { streamChat, type ChatMessage, type StreamHandle } from "@/lib/ai-client";
import { findAsset } from "@/data/mock-assets";
import { cn } from "@/lib/utils";

const SUGGESTED_PROMPTS = [
  "What are my biggest quantum risks right now?",
  "Build me a 90-day migration plan.",
  "Explain harvest-now-decrypt-later for our top exposures.",
  "Which NIST PQC standards should we adopt?",
];

interface Message extends ChatMessage {
  id: string;
  status?: "streaming" | "done" | "error" | "aborted";
}

export function ChatPanel() {
  const { chatOpen, setChatOpen } = useAppStore();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const handleRef = useRef<StreamHandle | null>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Auto-scroll to bottom on new tokens
  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
  }, [messages]);

  // Focus input when opened
  useEffect(() => {
    if (chatOpen) {
      const t = setTimeout(() => inputRef.current?.focus(), 80);
      return () => clearTimeout(t);
    }
  }, [chatOpen]);

  const send = (text?: string) => {
    const content = (text ?? input).trim();
    if (!content || streaming) return;
    setInput("");

    const userMsg: Message = {
      id: `u_${Date.now()}`,
      role: "user",
      content,
      status: "done",
    };
    const assistantId = `a_${Date.now() + 1}`;
    const assistantMsg: Message = {
      id: assistantId,
      role: "assistant",
      content: "",
      status: "streaming",
    };

    const nextMessages = [...messages, userMsg, assistantMsg];
    setMessages(nextMessages);
    setStreaming(true);

    handleRef.current = streamChat(
      nextMessages
        .filter((m) => m.role !== "assistant" || m.id !== assistantId)
        .map((m) => ({ role: m.role, content: m.content })),
      null,
      (token) => {
        setMessages((curr) =>
          curr.map((m) =>
            m.id === assistantId ? { ...m, content: m.content + token } : m
          )
        );
      },
      () => {
        setStreaming(false);
        setMessages((curr) =>
          curr.map((m) =>
            m.id === assistantId ? { ...m, status: "done" } : m
          )
        );
      },
      (err) => {
        console.error(err);
        setStreaming(false);
        setMessages((curr) =>
          curr.map((m) =>
            m.id === assistantId
              ? {
                  ...m,
                  status: "error",
                  content:
                    m.content +
                    "\n\n*[Stream interrupted — the AI service is unavailable. Please retry.]*",
                }
              : m
          )
        );
      }
    );
  };

  const stop = () => {
    handleRef.current?.abort();
    setStreaming(false);
    setMessages((curr) =>
      curr.map((m) =>
        m.status === "streaming" ? { ...m, status: "aborted" } : m
      )
    );
  };

  const clearChat = () => {
    handleRef.current?.abort();
    setStreaming(false);
    setMessages([]);
  };

  const onKey = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  };

  return (
    <Sheet open={chatOpen} onOpenChange={setChatOpen}>
      <SheetContent
        side="right"
        width="520px"
        className="!w-[520px] !max-w-[100vw] p-0 flex flex-col"
      >
        <SheetHeader className="!p-5 !border-b !border-white/5 flex-row items-center gap-3 flex">
          <div className="grid place-items-center h-9 w-9 rounded-xl bg-quantum-gradient shadow-glow shrink-0">
            <Sparkles className="h-4 w-4 text-white" />
          </div>
          <div className="flex-1 min-w-0">
            <SheetTitle className="text-base">CryptoAtlas AI</SheetTitle>
            <SheetDescription className="text-[11px] mt-0.5">
              Grounded on your live cryptographic inventory
            </SheetDescription>
          </div>
          {messages.length > 0 && (
            <Button size="sm" variant="ghost" onClick={clearChat} className="!px-2">
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          )}
        </SheetHeader>

        {/* Messages */}
        <div
          ref={scrollerRef}
          className="flex-1 overflow-y-auto px-5 py-5 space-y-5 mask-fade-y"
        >
          {messages.length === 0 ? (
            <EmptyState onPick={send} />
          ) : (
            messages.map((m) => <MessageBubble key={m.id} message={m} />)
          )}
        </div>

        {/* Composer */}
        <div className="border-t border-white/5 bg-bg/40 px-5 py-4">
          {!streaming && messages.length > 0 && (
            <SuggestedRow onPick={send} />
          )}
          <div className="relative flex items-end gap-2">
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={onKey}
              placeholder="Ask about your inventory, a migration plan, NIST PQC, HNDL risk…"
              rows={1}
              className={cn(
                "flex-1 resize-none rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5",
                "text-sm text-fg placeholder:text-fg-subtle",
                "focus:outline-none focus:ring-2 focus:ring-quantum-400/40 focus:border-quantum-400/40",
                "max-h-32 leading-relaxed"
              )}
            />
            {streaming ? (
              <Button onClick={stop} variant="secondary" className="shrink-0">
                <Square className="h-3.5 w-3.5" />
                Stop
              </Button>
            ) : (
              <Button
                onClick={() => send()}
                disabled={!input.trim()}
                className="shrink-0"
              >
                <Send className="h-3.5 w-3.5" />
                Send
              </Button>
            )}
          </div>
          <div className="mt-1.5 flex items-center justify-between text-[10px] text-fg-subtle">
            <span>Enter to send · Shift+Enter for newline</span>
            <span>⌘J to toggle</span>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}

function EmptyState({ onPick }: { onPick: (q: string) => void }) {
  return (
    <div className="space-y-5">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="rounded-2xl border border-quantum-400/20 bg-quantum-gradient/[0.05] p-5"
      >
        <div className="flex items-center gap-2.5 mb-2">
          <Sparkles className="h-4 w-4 text-quantum-300" />
          <span className="text-sm font-semibold text-fg">
            Ready when you are.
          </span>
        </div>
        <p className="text-[12.5px] leading-relaxed text-fg-muted">
          I have full context on your tenant's <strong>250 assets</strong>,
          risk scores, and migration roadmap. Ask me anything — I cite the
          assets I reference so you can drill straight in.
        </p>
      </motion.div>

      <div>
        <div className="text-[10px] uppercase tracking-wider text-fg-subtle mb-2">
          Try these
        </div>
        <div className="space-y-1.5">
          {SUGGESTED_PROMPTS.map((p, i) => (
            <motion.button
              key={p}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 + i * 0.04 }}
              type="button"
              onClick={() => onPick(p)}
              className="w-full text-left rounded-xl border border-white/5 bg-white/[0.02] hover:bg-white/[0.05] hover:border-quantum-400/30 px-3.5 py-2.5 text-[13px] text-fg-muted hover:text-fg transition-all"
            >
              {p}
            </motion.button>
          ))}
        </div>
      </div>
    </div>
  );
}

function SuggestedRow({ onPick }: { onPick: (q: string) => void }) {
  const followups = [
    "What's the 30-day plan?",
    "Show me CA risks.",
    "Generate the executive report.",
  ];
  return (
    <div className="mb-2.5 flex flex-wrap gap-1.5">
      {followups.map((f) => (
        <button
          key={f}
          type="button"
          onClick={() => onPick(f)}
          className="rounded-full border border-white/10 bg-white/[0.03] hover:bg-white/[0.07] hover:text-fg px-2.5 py-1 text-[11px] text-fg-muted transition-colors"
        >
          {f}
        </button>
      ))}
    </div>
  );
}

function MessageBubble({ message }: { message: Message }) {
  if (message.role === "user") {
    return (
      <motion.div
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.18 }}
        className="flex gap-3 justify-end"
      >
        <div className="max-w-[85%] rounded-2xl rounded-tr-md bg-quantum-gradient text-white px-3.5 py-2.5 text-[13.5px] leading-relaxed shadow-glow">
          {message.content}
        </div>
        <div className="grid place-items-center h-8 w-8 rounded-full bg-white/[0.05] border border-white/10 shrink-0">
          <User className="h-3.5 w-3.5 text-fg-muted" />
        </div>
      </motion.div>
    );
  }
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.18 }}
      className="flex gap-3"
    >
      <div className="grid place-items-center h-8 w-8 rounded-full bg-quantum-gradient shadow-glow shrink-0">
        <Bot className="h-3.5 w-3.5 text-white" />
      </div>
      <div className="flex-1 min-w-0">
        {message.content.length === 0 && message.status === "streaming" ? (
          <div className="flex items-center gap-2 text-xs text-fg-muted py-1">
            <Loader2 className="h-3.5 w-3.5 animate-spin text-quantum-300" />
            Thinking…
          </div>
        ) : (
          <ChatMessageContent content={message.content} />
        )}
        {message.status === "streaming" && message.content.length > 0 && (
          <span className="inline-block h-3 w-1.5 bg-quantum-300 align-middle ml-0.5 animate-pulse" />
        )}
        {message.status === "aborted" && (
          <div className="mt-1.5 text-[11px] text-fg-subtle italic">
            (stopped)
          </div>
        )}
      </div>
    </motion.div>
  );
}

/** Renders assistant markdown, replacing [asset:id] tokens with clickable badges. */
function ChatMessageContent({ content }: { content: string }) {
  const navigate = useNavigate();
  const segments = useMemo(() => splitAssetCitations(content), [content]);
  const { setChatOpen } = useAppStore();

  return (
    <div className="space-y-2">
      {segments.map((seg, i) => {
        if (seg.kind === "text") {
          return <Markdown key={i}>{seg.text}</Markdown>;
        }
        const asset = findAsset(seg.id);
        return (
          <AnimatePresence key={i}>
            <motion.button
              type="button"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              onClick={() => {
                navigate(`/inventory/${seg.id}`);
                setChatOpen(false);
              }}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-md border border-quantum-400/30 bg-quantum-gradient/[0.08]",
                "px-2 py-0.5 text-[11.5px] text-quantum-200 hover:bg-quantum-gradient/[0.15] hover:text-quantum-100 transition-colors",
                "font-medium mx-0.5 align-baseline"
              )}
            >
              <span className="text-quantum-300/80">▸</span>
              {asset ? asset.subjectCN : seg.id}
            </motion.button>
          </AnimatePresence>
        );
      })}
    </div>
  );
}

type Segment = { kind: "text"; text: string } | { kind: "asset"; id: string };
function splitAssetCitations(input: string): Segment[] {
  const re = /\[asset:([\w-]+)\]/g;
  const out: Segment[] = [];
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(input)) !== null) {
    if (m.index > last) {
      out.push({ kind: "text", text: input.slice(last, m.index) });
    }
    out.push({ kind: "asset", id: m[1] });
    last = re.lastIndex;
  }
  if (last < input.length) {
    out.push({ kind: "text", text: input.slice(last) });
  }
  return out;
}
