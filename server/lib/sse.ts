import type { Response } from "express";

/** Configure response headers for an SSE stream. */
export function openSSE(res: Response) {
  res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
  res.setHeader("Cache-Control", "no-cache, no-transform");
  res.setHeader("Connection", "keep-alive");
  res.setHeader("X-Accel-Buffering", "no");
  // Disable Nagle so small chunks ship immediately.
  res.socket?.setNoDelay(true);
  res.flushHeaders?.();
  // Leading comment forces clients to commit the response.
  res.write(": ready\n\n");
}

/** Send a token. We JSON-encode so newlines and quotes are preserved. */
export function sendToken(res: Response, text: string) {
  res.write(`data: ${JSON.stringify(text)}\n\n`);
}

export function sendEnd(res: Response) {
  res.write("event: end\ndata: \n\n");
  res.end();
}

export function sendError(res: Response, message: string) {
  res.write(`event: error\ndata: ${JSON.stringify(message)}\n\n`);
  res.end();
}

/**
 * Coalesces an async iterable of small tokens into larger chunks emitted
 * on a ~70ms cadence. This avoids OS-level write buffering issues with
 * tiny SSE frames and gives the UI a smooth typewriter feel.
 */
export async function* batchStream(
  src: AsyncIterable<string>,
  cadenceMs = 70,
  maxBytes = 80
): AsyncGenerator<string> {
  let buf = "";
  let last = Date.now();
  for await (const t of src) {
    buf += t;
    const now = Date.now();
    if (now - last >= cadenceMs || buf.length >= maxBytes) {
      yield buf;
      buf = "";
      last = now;
    }
  }
  if (buf) yield buf;
}
