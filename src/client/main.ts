// ============================================================
// FinAnalyst AI — Main Client Entry Point
// ============================================================

import { uploadFiles, removeFile, getUploadedFileIds, renderFileList, clearUploads } from "./lib/upload.js";
import { streamAnalysis } from "./lib/analysis.js";
import { renderMarkdown } from "./lib/markdown.js";
import { showToast } from "./lib/toast.js";
import { initSteps, resetSteps, advanceToProcessing, advanceToResult, setErrorState } from "./lib/steps.js";
import type { AnalysisResult, FinancialMetric } from "../shared/types.js";

// ── DOM refs ──────────────────────────────────────────────
const form            = document.getElementById("analysisForm")  as HTMLFormElement;
const questionInput   = document.getElementById("questionInput") as HTMLTextAreaElement;
const contextInput    = document.getElementById("contextInput")  as HTMLInputElement;
const questionError   = document.getElementById("questionError") as HTMLSpanElement;
const analyzeBtn      = document.getElementById("analyzeBtn")    as HTMLButtonElement;
const dropzone        = document.getElementById("dropzone")      as HTMLDivElement;
const fileInput       = document.getElementById("fileInput")     as HTMLInputElement;
const browseBtn       = document.getElementById("browseBtn")     as HTMLButtonElement;
const fileList        = document.getElementById("fileList")      as HTMLUListElement;
const inputPanel      = document.getElementById("inputPanel")    as HTMLElement;
const outputPanel     = document.getElementById("outputPanel")   as HTMLElement;
const outputStreaming  = document.getElementById("outputStreaming") as HTMLDivElement;
const outputSummary   = document.getElementById("outputSummary") as HTMLParagraphElement;
const outputTimestamp = document.getElementById("outputTimestamp") as HTMLParagraphElement;
const outputBadges    = document.getElementById("outputBadges")  as HTMLDivElement;
const metricsSection  = document.getElementById("metricsSection") as HTMLDivElement;
const metricsTableBody = document.getElementById("metricsTableBody") as HTMLTableSectionElement;
const rawAnswerSection = document.getElementById("rawAnswerSection") as HTMLDivElement;
const outputRaw       = document.getElementById("outputRaw")     as HTMLDivElement;
const nextStepsSection = document.getElementById("nextStepsSection") as HTMLDivElement;
const nextStepsList   = document.getElementById("nextStepsList") as HTMLOListElement;
const citationsSection = document.getElementById("citationsSection") as HTMLDivElement;
const citationsList   = document.getElementById("citationsList") as HTMLUListElement;
const copyBtn         = document.getElementById("copyBtn")       as HTMLButtonElement;
const exportBtn       = document.getElementById("exportBtn")     as HTMLButtonElement;
const newFromResultBtn = document.getElementById("newFromResultBtn") as HTMLButtonElement;
const errorBanner     = document.getElementById("errorBanner")   as HTMLDivElement;
const errorMessage    = document.getElementById("errorMessage")  as HTMLSpanElement;
const dismissError    = document.getElementById("dismissError")  as HTMLButtonElement;
const toastContainer  = document.getElementById("toastContainer") as HTMLDivElement;
const hamburgerBtn    = document.getElementById("hamburgerBtn")  as HTMLButtonElement;
const sidebar         = document.getElementById("sidebar")       as HTMLElement;
const sidebarOverlay  = document.getElementById("sidebarOverlay") as HTMLDivElement;
const newAnalysisBtn  = document.getElementById("newAnalysisBtn") as HTMLButtonElement;

// ── State ─────────────────────────────────────────────────
let currentResult: AnalysisResult | null = null;
let isAnalyzing = false;

// ── Init ──────────────────────────────────────────────────
initSteps();
resetSteps();
bindSidebarNav();
bindDropzone();
bindFormSubmit();
bindOutputActions();
bindMobileMenu();
bindKeyboardShortcuts();

// ── Sidebar nav ───────────────────────────────────────────
function bindSidebarNav(): void {
  document.querySelectorAll<HTMLAnchorElement>(".sidebar__nav-item").forEach((item) => {
    item.addEventListener("click", (e) => {
      e.preventDefault();
      document.querySelectorAll(".sidebar__nav-item").forEach((el) =>
        el.classList.remove("is-active")
      );
      item.classList.add("is-active");
    });
  });

  newAnalysisBtn.addEventListener("click", startNewAnalysis);
}

// ── Mobile menu ───────────────────────────────────────────
function bindMobileMenu(): void {
  hamburgerBtn.addEventListener("click", () => {
    const isOpen = sidebar.classList.toggle("is-open");
    sidebarOverlay.classList.toggle("is-visible", isOpen);
    hamburgerBtn.setAttribute("aria-expanded", String(isOpen));
  });

  sidebarOverlay.addEventListener("click", closeSidebar);
}

function closeSidebar(): void {
  sidebar.classList.remove("is-open");
  sidebarOverlay.classList.remove("is-visible");
  hamburgerBtn.setAttribute("aria-expanded", "false");
}

// ── Dropzone ──────────────────────────────────────────────
function bindDropzone(): void {
  browseBtn.addEventListener("click", () => fileInput.click());

  dropzone.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      fileInput.click();
    }
  });

  fileInput.addEventListener("change", async () => {
    if (fileInput.files?.length) {
      await handleFiles(Array.from(fileInput.files));
      fileInput.value = ""; // reset so same file can be re-added
    }
  });

  dropzone.addEventListener("dragover", (e) => {
    e.preventDefault();
    dropzone.classList.add("is-drag-over");
  });

  dropzone.addEventListener("dragleave", (e) => {
    if (!dropzone.contains(e.relatedTarget as Node)) {
      dropzone.classList.remove("is-drag-over");
    }
  });

  dropzone.addEventListener("drop", async (e) => {
    e.preventDefault();
    dropzone.classList.remove("is-drag-over");
    const files = Array.from(e.dataTransfer?.files ?? []);
    if (files.length) await handleFiles(files);
  });
}

async function handleFiles(files: File[]): Promise<void> {
  try {
    await uploadFiles(files);
    renderFileList(fileList, handleRemoveFile);
  } catch (err) {
    showError(err instanceof Error ? err.message : "Upload failed");
  }
}

async function handleRemoveFile(id: string): Promise<void> {
  try {
    await removeFile(id);
    renderFileList(fileList, handleRemoveFile);
  } catch {
    showToast("Failed to remove file", "error");
  }
}

// ── Form submit ───────────────────────────────────────────
function bindFormSubmit(): void {
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!isAnalyzing) void startAnalysis();
  });
}

async function startAnalysis(): Promise<void> {
  const question = questionInput.value.trim();

  // Validate
  if (!question) {
    questionInput.classList.add("is-error");
    questionError.textContent = "Please enter a financial question to analyze.";
    questionInput.focus();
    return;
  }

  questionInput.classList.remove("is-error");
  questionError.textContent = "";
  isAnalyzing = true;

  setAnalyzingState(true);
  hideError();
  advanceToProcessing();
  showStreamingPanel();

  let streamBuffer = "";

  try {
    await streamAnalysis(
      question,
      contextInput.value.trim() || undefined,
      getUploadedFileIds(),
      {
        onText: (chunk) => {
          streamBuffer += chunk;
          appendStreamText(chunk);
        },
        onDone: (result) => {
          currentResult = result;
          renderResult(result);
          advanceToResult();
        },
        onError: (message) => {
          showError(message);
          setErrorState();
        },
      }
    );
  } catch (err) {
    showError(err instanceof Error ? err.message : "An unexpected error occurred");
    setErrorState();
  } finally {
    isAnalyzing = false;
    setAnalyzingState(false);
  }
}

function setAnalyzingState(analyzing: boolean): void {
  analyzeBtn.disabled = analyzing;
  analyzeBtn.classList.toggle("is-loading", analyzing);

  const label = analyzeBtn.querySelector<HTMLSpanElement>(".btn__label");
  const spinner = analyzeBtn.querySelector<HTMLSpanElement>(".btn__spinner");
  const loadingText = analyzeBtn.querySelector<HTMLSpanElement>(".btn__loading-text");

  if (label)      label.hidden = analyzing;
  if (spinner)    spinner.hidden = !analyzing;
  if (loadingText) loadingText.hidden = !analyzing;
}

function showStreamingPanel(): void {
  outputPanel.hidden = false;
  outputStreaming.hidden = false;
  outputStreaming.innerHTML = `<div class="streaming-cursor"></div>`;
  outputSummary.textContent = "";
  outputTimestamp.textContent = "";
  outputBadges.innerHTML = `<span class="badge badge--analyzing">⬤ Analyzing</span>`;

  // Hide result sections while streaming
  metricsSection.hidden = true;
  rawAnswerSection.hidden = true;
  nextStepsSection.hidden = true;
  citationsSection.hidden = true;

  outputPanel.scrollIntoView({ behavior: "smooth", block: "start" });
}

function appendStreamText(chunk: string): void {
  const cursor = outputStreaming.querySelector(".streaming-cursor");
  const textNode = document.createTextNode(chunk);
  if (cursor) {
    outputStreaming.insertBefore(textNode, cursor);
  } else {
    outputStreaming.appendChild(textNode);
  }
  // Auto-scroll streaming area
  outputStreaming.scrollTop = outputStreaming.scrollHeight;
}

// ── Render final result ───────────────────────────────────
function renderResult(result: AnalysisResult): void {
  outputStreaming.hidden = true;

  outputTimestamp.textContent = new Date().toLocaleString("en-US", {
    month: "short", day: "numeric", year: "numeric",
    hour: "2-digit", minute: "2-digit",
  });

  outputBadges.innerHTML = `<span class="badge badge--complete">✓ Complete</span>`;

  // Summary
  outputSummary.textContent = result.summary;

  // Metrics table
  if (result.metrics.length > 0) {
    renderMetrics(result.metrics);
    metricsSection.hidden = false;
  }

  // Raw answer (markdown)
  if (result.rawAnswer) {
    // Never use innerHTML with untrusted content — rawAnswer comes from our own Gemini call
    // but we still use our safe renderer to strip any accidental HTML
    outputRaw.innerHTML = renderMarkdown(result.rawAnswer);
    rawAnswerSection.hidden = false;
  }

  // Next steps
  if (result.nextSteps.length > 0) {
    nextStepsList.innerHTML = result.nextSteps
      .map((step) => `<li>${escapeHtml(step)}</li>`)
      .join("");
    nextStepsSection.hidden = false;
  }

  // Citations
  if (result.citations.length > 0) {
    citationsList.innerHTML = result.citations
      .map(
        (c) => `
          <li>
            <span class="citation-tag">
              <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                <polyline points="14 2 14 8 20 8"/>
              </svg>
              ${escapeHtml(c.filename)}${c.page ? ` · p.${c.page}` : ""}
            </span>
          </li>`
      )
      .join("");
    citationsSection.hidden = false;
  }

  outputPanel.scrollIntoView({ behavior: "smooth", block: "start" });
}

function renderMetrics(metrics: FinancialMetric[]): void {
  metricsTableBody.innerHTML = metrics
    .map((m) => {
      const deltaClass = m.delta === undefined ? "neutral"
        : m.delta > 0 ? "positive" : "negative";
      const deltaText = m.delta === undefined ? "—"
        : m.delta > 0
          ? `<span class="positive delta-positive">${(m.delta * 100).toFixed(1)}%</span>`
          : `<span class="negative delta-negative">${(m.delta * 100).toFixed(1)}%</span>`;

      return `
        <tr>
          <td>${escapeHtml(m.label)}</td>
          <td class="text-right ${deltaClass}">${escapeHtml(m.value)}</td>
          <td class="text-right">${deltaText}</td>
          <td class="neutral">${m.source ? escapeHtml(m.source) : "—"}</td>
        </tr>`;
    })
    .join("");
}

// ── Output panel actions ──────────────────────────────────
function bindOutputActions(): void {
  copyBtn.addEventListener("click", async () => {
    if (!currentResult) return;
    const text = [
      currentResult.summary,
      "",
      currentResult.rawAnswer,
      "",
      "Next Steps:",
      ...currentResult.nextSteps.map((s, i) => `${i + 1}. ${s}`),
    ].join("\n");

    await navigator.clipboard.writeText(text);
    showToast("Copied to clipboard", "success");
  });

  exportBtn.addEventListener("click", () => {
    showToast("PDF export coming soon", "info");
  });

  newFromResultBtn.addEventListener("click", startNewAnalysis);
  dismissError.addEventListener("click", hideError);
}

function startNewAnalysis(): void {
  currentResult = null;
  isAnalyzing = false;

  outputPanel.hidden = true;
  inputPanel.scrollIntoView({ behavior: "smooth", block: "start" });

  questionInput.value = "";
  contextInput.value = "";
  questionInput.classList.remove("is-error");
  questionError.textContent = "";

  clearUploads();
  renderFileList(fileList, handleRemoveFile);

  resetSteps();
  hideError();
  setAnalyzingState(false);

  questionInput.focus();
  closeSidebar();
}

// ── Error handling ────────────────────────────────────────
function showError(message: string): void {
  errorMessage.textContent = message;
  errorBanner.hidden = false;
  errorBanner.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

function hideError(): void {
  errorBanner.hidden = true;
  errorMessage.textContent = "";
}

// ── Keyboard shortcuts ────────────────────────────────────
function bindKeyboardShortcuts(): void {
  document.addEventListener("keydown", (e) => {
    // Cmd+Enter — submit
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
      e.preventDefault();
      if (!isAnalyzing) void startAnalysis();
    }
    // Cmd+N — new analysis
    if ((e.metaKey || e.ctrlKey) && e.key === "n") {
      e.preventDefault();
      startNewAnalysis();
    }
    // Escape — close sidebar on mobile
    if (e.key === "Escape") {
      closeSidebar();
    }
  });
}

// ── Utility ───────────────────────────────────────────────
function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// Suppress unused warning — toastContainer is used implicitly by showToast
void toastContainer;
