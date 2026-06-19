// Minimal safe markdown renderer — no innerHTML from untrusted content
// Supports: ## headings, **bold**, `code`, bullet/number lists, paragraphs

export function renderMarkdown(raw: string): string {
  const lines = raw.split("\n");
  const out: string[] = [];
  let inList = false;
  let listType: "ul" | "ol" | null = null;

  const closeList = () => {
    if (inList) {
      out.push(listType === "ol" ? "</ol>" : "</ul>");
      inList = false;
      listType = null;
    }
  };

  for (const line of lines) {
    // H2
    if (/^## (.+)/.test(line)) {
      closeList();
      out.push(`<h2>${escapeAndInline(line.replace(/^## /, ""))}</h2>`);
      continue;
    }
    // H3
    if (/^### (.+)/.test(line)) {
      closeList();
      out.push(`<h3>${escapeAndInline(line.replace(/^### /, ""))}</h3>`);
      continue;
    }
    // Ordered list
    const olMatch = line.match(/^\d+\. (.+)/);
    if (olMatch) {
      if (!inList || listType !== "ol") {
        closeList();
        out.push("<ol>");
        inList = true;
        listType = "ol";
      }
      out.push(`<li>${escapeAndInline(olMatch[1] ?? "")}</li>`);
      continue;
    }
    // Unordered list
    const ulMatch = line.match(/^[-*] (.+)/);
    if (ulMatch) {
      if (!inList || listType !== "ul") {
        closeList();
        out.push("<ul>");
        inList = true;
        listType = "ul";
      }
      out.push(`<li>${escapeAndInline(ulMatch[1] ?? "")}</li>`);
      continue;
    }
    // Empty line
    if (line.trim() === "") {
      closeList();
      out.push("");
      continue;
    }
    // Regular paragraph line
    closeList();
    out.push(`<p>${escapeAndInline(line)}</p>`);
  }

  closeList();
  return out.join("\n");
}

// Inline formatting: **bold**, `code`, _italic_ — with HTML escaping
function escapeAndInline(text: string): string {
  return escapeHtml(text)
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/`(.+?)`/g, "<code>$1</code>")
    .replace(/_(.+?)_/g, "<em>$1</em>");
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
