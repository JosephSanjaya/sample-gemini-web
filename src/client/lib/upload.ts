// File upload handling — drag & drop + browse

import type { UploadedFile } from "../../shared/types.js";

export interface UploadState {
  files: Map<string, UploadedFile>; // fileId → metadata
}

const state: UploadState = { files: new Map() };

// Upload files to backend and update state
export async function uploadFiles(rawFiles: File[]): Promise<UploadedFile[]> {
  const formData = new FormData();
  for (const file of rawFiles) {
    formData.append("files", file);
  }

  const res = await fetch("/api/upload", { method: "POST", body: formData });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: "Upload failed" }));
    throw new Error((err as { error: string }).error ?? "Upload failed");
  }

  const { files } = (await res.json()) as { files: UploadedFile[] };
  for (const f of files) {
    state.files.set(f.id, f);
  }
  return files;
}

export async function removeFile(fileId: string): Promise<void> {
  await fetch(`/api/upload/${fileId}`, { method: "DELETE" });
  state.files.delete(fileId);
}

export function getUploadedFileIds(): string[] {
  return Array.from(state.files.keys());
}

export function clearUploads(): void {
  state.files.clear();
}

// Render the file list into the DOM
export function renderFileList(
  container: HTMLUListElement,
  onRemove: (id: string) => void
): void {
  container.innerHTML = "";
  for (const [id, file] of state.files) {
    const li = document.createElement("li");
    li.className = "file-item";
    li.dataset["fileId"] = id;

    li.innerHTML = `
      <span class="file-item__icon" aria-hidden="true">
        ${fileIcon(file.name)}
      </span>
      <span class="file-item__name" title="${escapeHtml(file.name)}">${escapeHtml(file.name)}</span>
      <span class="file-item__size">${formatBytes(file.size)}</span>
      <button
        class="file-item__remove"
        aria-label="Remove ${escapeHtml(file.name)}"
        type="button"
        data-file-id="${id}"
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
        </svg>
      </button>
    `;

    li.querySelector<HTMLButtonElement>(".file-item__remove")?.addEventListener(
      "click",
      () => onRemove(id)
    );
    container.appendChild(li);
  }
}

function fileIcon(name: string): string {
  const ext = name.split(".").pop()?.toLowerCase();
  const iconMap: Record<string, string> = {
    pdf:  `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>`,
    xlsx: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M9 3v18"/></svg>`,
    xls:  `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M9 3v18"/></svg>`,
    csv:  `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="16" y2="17"/></svg>`,
  };
  return iconMap[ext ?? ""] ?? `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>`;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes}B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)}KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)}MB`;
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
