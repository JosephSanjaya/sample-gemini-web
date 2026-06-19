// Toast notification helper

type ToastKind = "success" | "error" | "info";

export function showToast(message: string, kind: ToastKind = "info", durationMs = 3000): void {
  const container = document.getElementById("toastContainer");
  if (!container) return;

  const toast = document.createElement("div");
  toast.className = `toast toast--${kind}`;
  toast.textContent = message;

  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.transition = "opacity 0.3s ease-out";
    setTimeout(() => toast.remove(), 300);
  }, durationMs);
}
