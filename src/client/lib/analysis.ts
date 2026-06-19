// Analysis streaming — SSE consumer

import type { AnalysisChunk, AnalysisResult } from "../../shared/types.js";

export interface AnalysisCallbacks {
  onText:    (chunk: string) => void;
  onDone:    (result: AnalysisResult) => void;
  onError:   (message: string) => void;
}

export async function streamAnalysis(
  question: string,
  context: string | undefined,
  fileIds: string[],
  callbacks: AnalysisCallbacks
): Promise<void> {
  const res = await fetch("/api/analyze/stream", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ question, context, fileIds }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: "Analysis failed" }));
    callbacks.onError((err as { error: string }).error ?? "Analysis failed");
    return;
  }

  const reader = res.body?.getReader();
  if (!reader) {
    callbacks.onError("No response stream available");
    return;
  }

  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });

    // Parse SSE frames — each is "data: {...}\n\n"
    const frames = buffer.split("\n\n");
    buffer = frames.pop() ?? "";

    for (const frame of frames) {
      const line = frame.trim();
      if (!line.startsWith("data: ")) continue;

      const jsonStr = line.slice(6);
      let chunk: AnalysisChunk;
      try {
        chunk = JSON.parse(jsonStr) as AnalysisChunk;
      } catch {
        continue;
      }

      if (chunk.type === "text") {
        callbacks.onText(chunk.content);
      } else if (chunk.type === "done") {
        const result = JSON.parse(chunk.content) as AnalysisResult;
        callbacks.onDone(result);
      } else if (chunk.type === "error") {
        callbacks.onError(chunk.content);
      }
    }
  }
}
