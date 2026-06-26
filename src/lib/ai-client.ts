// Tiny SSE-aware AI client for the React app.
// Each call returns an async-iterable of text chunks streamed from the server.

export interface ChatMessage {
  role: "user" | "assistant" | "system";
  content: string;
}

/** Stream text from a POST endpoint that emits Server-Sent Events.
 *  Each `data: <token>` is yielded as a chunk. Lines that begin with `event: end`
 *  terminate the stream. Implementations on the server are kept simple. */
async function* streamSSE(
  url: string,
  body: unknown,
  signal?: AbortSignal
): AsyncGenerator<string, void, void> {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal,
  });
  if (!res.ok || !res.body) {
    throw new Error(`AI request failed: ${res.status}`);
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buf = "";

  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    buf += decoder.decode(value, { stream: true });

    // SSE events delimited by blank lines.
    const events = buf.split("\n\n");
    buf = events.pop() ?? "";

    for (const evt of events) {
      const lines = evt.split("\n");
      let event = "message";
      const dataLines: string[] = [];
      for (const line of lines) {
        if (line.startsWith("event:")) event = line.slice(6).trim();
        else if (line.startsWith("data:")) dataLines.push(line.slice(5).trimStart());
      }
      const data = dataLines.join("\n");
      if (event === "end") return;
      if (event === "error") throw new Error(data || "stream error");
      if (data) {
        try {
          // Allow JSON or raw text
          const parsed = JSON.parse(data);
          if (typeof parsed === "string") yield parsed;
          else if (parsed?.text) yield parsed.text;
          else yield JSON.stringify(parsed);
        } catch {
          yield data;
        }
      }
    }
  }
}

export interface StreamHandle {
  abort: () => void;
}

export function streamChat(
  messages: ChatMessage[],
  context: unknown,
  onToken: (t: string) => void,
  onDone: () => void,
  onError: (err: unknown) => void
): StreamHandle {
  const ctrl = new AbortController();
  (async () => {
    try {
      for await (const chunk of streamSSE(
        "/api/chat",
        { messages, context },
        ctrl.signal
      )) {
        onToken(chunk);
      }
      onDone();
    } catch (err) {
      if ((err as any)?.name === "AbortError") onDone();
      else onError(err);
    }
  })();
  return { abort: () => ctrl.abort() };
}

export function streamClassify(
  assetId: string,
  onToken: (t: string) => void,
  onDone: () => void,
  onError: (err: unknown) => void
): StreamHandle {
  const ctrl = new AbortController();
  (async () => {
    try {
      for await (const chunk of streamSSE(
        "/api/classify",
        { assetId },
        ctrl.signal
      )) {
        onToken(chunk);
      }
      onDone();
    } catch (err) {
      if ((err as any)?.name === "AbortError") onDone();
      else onError(err);
    }
  })();
  return { abort: () => ctrl.abort() };
}

export function streamRoadmap(
  assetId: string,
  onToken: (t: string) => void,
  onDone: () => void,
  onError: (err: unknown) => void
): StreamHandle {
  const ctrl = new AbortController();
  (async () => {
    try {
      for await (const chunk of streamSSE(
        "/api/roadmap",
        { assetId },
        ctrl.signal
      )) {
        onToken(chunk);
      }
      onDone();
    } catch (err) {
      if ((err as any)?.name === "AbortError") onDone();
      else onError(err);
    }
  })();
  return { abort: () => ctrl.abort() };
}

export function streamReport(
  context: unknown,
  onToken: (t: string) => void,
  onDone: () => void,
  onError: (err: unknown) => void
): StreamHandle {
  const ctrl = new AbortController();
  (async () => {
    try {
      for await (const chunk of streamSSE("/api/report", { context }, ctrl.signal)) {
        onToken(chunk);
      }
      onDone();
    } catch (err) {
      if ((err as any)?.name === "AbortError") onDone();
      else onError(err);
    }
  })();
  return { abort: () => ctrl.abort() };
}
