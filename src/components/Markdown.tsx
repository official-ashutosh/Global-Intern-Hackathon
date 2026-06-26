import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { cn } from "@/lib/utils";

/** Compact, theme-aware markdown renderer used by streamed AI output. */
export function Markdown({
  children,
  className,
}: {
  children: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "text-sm leading-relaxed text-fg-muted",
        "[&>*+*]:mt-2.5",
        "[&_h1]:text-base [&_h1]:font-semibold [&_h1]:text-fg",
        "[&_h2]:text-sm [&_h2]:font-semibold [&_h2]:text-fg [&_h2]:mt-4",
        "[&_h3]:text-[13px] [&_h3]:font-semibold [&_h3]:text-fg [&_h3]:mt-3",
        "[&_p]:text-fg-muted",
        "[&_strong]:text-fg [&_strong]:font-semibold",
        "[&_em]:text-quantum-200 [&_em]:not-italic [&_em]:font-medium",
        "[&_ul]:list-disc [&_ul]:pl-5 [&_ul]:space-y-1",
        "[&_ol]:list-decimal [&_ol]:pl-5 [&_ol]:space-y-1",
        "[&_li]:marker:text-quantum-300/60",
        "[&_code]:rounded [&_code]:bg-white/[0.06] [&_code]:px-1 [&_code]:py-px [&_code]:font-mono [&_code]:text-[12px] [&_code]:text-quantum-200",
        "[&_pre]:rounded-lg [&_pre]:bg-bg-elevated/60 [&_pre]:border [&_pre]:border-white/5 [&_pre]:p-3 [&_pre]:text-xs [&_pre]:overflow-x-auto",
        "[&_blockquote]:border-l-2 [&_blockquote]:border-quantum-400/40 [&_blockquote]:pl-3 [&_blockquote]:text-fg",
        "[&_a]:text-quantum-200 [&_a:hover]:text-quantum-100 [&_a]:underline-offset-2 [&_a]:underline",
        "[&_hr]:border-white/5 [&_hr]:my-3",
        "[&_table]:w-full [&_table]:text-xs [&_table]:border-collapse",
        "[&_th]:text-left [&_th]:px-2 [&_th]:py-1 [&_th]:border [&_th]:border-white/10 [&_th]:bg-white/[0.03] [&_th]:text-fg",
        "[&_td]:px-2 [&_td]:py-1 [&_td]:border [&_td]:border-white/10",
        className
      )}
    >
      <ReactMarkdown remarkPlugins={[remarkGfm]}>{children}</ReactMarkdown>
    </div>
  );
}
