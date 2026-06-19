// Shared types between server and client

export type AnalysisStep = "idle" | "input" | "processing" | "result" | "error";

export interface AnalysisRequest {
  question: string;
  context?: string;
  fileIds?: string[];
}

export interface AnalysisChunk {
  type: "text" | "table" | "next_steps" | "citation" | "done" | "error";
  content: string;
}

export interface FinancialMetric {
  label: string;
  value: string;
  delta?: number; // positive = up, negative = down, absent = neutral
  source?: string;
}

export interface AnalysisResult {
  summary: string;
  metrics: FinancialMetric[];
  nextSteps: string[];
  citations: Citation[];
  rawAnswer: string;
}

export interface Citation {
  filename: string;
  page?: number;
}

export interface UploadedFile {
  id: string;
  name: string;
  size: number;
  type: string;
  uploadedAt: string;
}

export interface RecentDocument {
  id: string;
  name: string;
  size: string;
  ago: string;
  type: "xlsx" | "pdf" | "csv" | "other";
}
