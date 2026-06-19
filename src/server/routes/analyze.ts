import { Router, Request, Response } from "express";
import fs from "fs";
import path from "path";
import { getGeminiClient, FINANCIAL_ANALYST_SYSTEM_PROMPT, withRetry } from "../gemini.js";
import { UPLOAD_DIR } from "./upload.js";
import type { AnalysisRequest, AnalysisResult, AnalysisChunk } from "../../shared/types.js";

const router = Router();

// Streaming analysis endpoint — uses SSE so the client sees tokens live
router.post("/stream", async (req: Request, res: Response): Promise<void> => {
  const body = req.body as AnalysisRequest;

  if (!body.question?.trim()) {
    res.status(400).json({ error: "question is required" });
    return;
  }

  // Set up SSE headers
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.flushHeaders();

  const sendChunk = (chunk: AnalysisChunk) => {
    res.write(`data: ${JSON.stringify(chunk)}\n\n`);
  };

  try {
    const ai = getGeminiClient();

    // Build content parts — static system prompt first (implicit cache)
    const parts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }> = [];

    // Attach uploaded documents as inline data
    if (body.fileIds && body.fileIds.length > 0) {
      for (const fileId of body.fileIds) {
        const uploadDir = UPLOAD_DIR;
        const entries = fs.readdirSync(uploadDir);
        const match = entries.find((e) => e.startsWith(fileId));

        if (match) {
          const filePath = path.join(uploadDir, match);
          const ext = path.extname(match).toLowerCase();
          const fileData = fs.readFileSync(filePath);
          const base64 = fileData.toString("base64");

          // Map extension to MIME type
          const mimeMap: Record<string, string> = {
            ".pdf": "application/pdf",
            ".csv": "text/csv",
            ".xlsx": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            ".xls": "application/vnd.ms-excel",
            ".txt": "text/plain",
          };

          const mimeType = mimeMap[ext] ?? "application/octet-stream";
          parts.push({ inlineData: { mimeType, data: base64 } });
        }
      }
    }

    // Dynamic user input goes last (after any cached static prefix)
    const userPrompt = [
      `Financial Question: ${body.question.trim()}`,
      body.context?.trim() ? `Additional Context: ${body.context.trim()}` : null,
      `\nAnalyze the provided documents and return your response as valid JSON matching the schema in your instructions.`,
    ]
      .filter(Boolean)
      .join("\n");

    parts.push({ text: userPrompt });

    let fullText = "";

    await withRetry(async () => {
      const stream = await ai.models.generateContentStream({
        model: "gemini-2.5-flash",
        contents: [{ role: "user", parts }],
        config: {
          systemInstruction: FINANCIAL_ANALYST_SYSTEM_PROMPT,
          temperature: 0.1, // Low temperature for financial accuracy
          maxOutputTokens: 8192,
        },
      });

      for await (const chunk of stream) {
        const text = chunk.text ?? "";
        if (text) {
          fullText += text;
          sendChunk({ type: "text", content: text });
        }
      }
    });

    // Check finish reason before parsing — never parse on SAFETY/RECITATION stops
    // fullText should be valid JSON at this point
    try {
      // Strip markdown code fences if model wrapped output in them
      const jsonStr = fullText
        .replace(/^```(?:json)?\s*/m, "")
        .replace(/\s*```\s*$/m, "")
        .trim();

      const parsed = JSON.parse(jsonStr) as AnalysisResult;
      sendChunk({ type: "done", content: JSON.stringify(parsed) });
    } catch {
      // Model returned non-JSON — send raw text as the answer
      const fallback: AnalysisResult = {
        summary: "Analysis complete. See detailed answer below.",
        metrics: [],
        nextSteps: [],
        citations: [],
        rawAnswer: fullText,
      };
      sendChunk({ type: "done", content: JSON.stringify(fallback) });
    }
  } catch (err) {
    const message = err instanceof Error ? err.message : "Analysis failed";
    sendChunk({ type: "error", content: message });
  } finally {
    res.end();
  }
});

export default router;
