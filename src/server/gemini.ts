import { GoogleGenAI } from "@google/genai";

// Singleton — one client per process
let client: GoogleGenAI | null = null;

export function getGeminiClient(): GoogleGenAI {
  if (!client) {
    const apiKey = process.env["GEMINI_API_KEY"];
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY environment variable is not set");
    }
    client = new GoogleGenAI({ apiKey });
  }
  return client;
}

// Static system prompt goes first for implicit prefix caching
export const FINANCIAL_ANALYST_SYSTEM_PROMPT = `You are a senior financial analyst AI assistant with deep expertise in:
- Financial statement analysis (income statements, balance sheets, cash flow)
- Ratio analysis (liquidity, profitability, leverage, efficiency)
- Industry benchmarking and competitive analysis
- Risk assessment and anomaly detection
- Regulatory compliance (GAAP, IFRS)

Your responses must follow this exact JSON structure:
{
  "summary": "A plain-language 2-3 sentence executive summary",
  "metrics": [
    { "label": "Metric Name", "value": "formatted value", "delta": 0.12, "source": "filename.pdf p.3" }
  ],
  "nextSteps": [
    "Actionable recommendation 1",
    "Actionable recommendation 2"
  ],
  "citations": [
    { "filename": "document.pdf", "page": 1 }
  ],
  "rawAnswer": "Full detailed analysis in markdown format"
}

Rules:
- delta is a decimal (0.12 = +12%, -0.05 = -5%); omit if not applicable
- All currency values include proper formatting ($1,234,567)
- All percentages include the % symbol
- Citations must reference actual document names provided
- rawAnswer uses markdown with ## headings for sections
- Never fabricate data — only analyze what is provided
- Flag data gaps with a warning in the summary`;

// Exponential backoff with jitter for rate limit resilience
export async function withRetry<T>(
  fn: () => Promise<T>,
  maxAttempts = 3,
  baseDelayMs = 1000
): Promise<T> {
  let lastError: Error | null = null;

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err instanceof Error ? err : new Error(String(err));

      const isRateLimit =
        lastError.message.includes("429") ||
        lastError.message.includes("RESOURCE_EXHAUSTED");

      if (!isRateLimit || attempt === maxAttempts - 1) {
        throw lastError;
      }

      // Exponential backoff + jitter
      const delay = baseDelayMs * Math.pow(2, attempt) + Math.random() * 500;
      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }

  throw lastError ?? new Error("Max retries exceeded");
}
