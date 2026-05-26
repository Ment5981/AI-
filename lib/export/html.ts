import { renderToStaticMarkup } from "react-dom/server";
import { createElement } from "react";
import { Render, type Data } from "@measured/puck";
import { puckConfig } from "@/lib/puck/config";

/**
 * Render the page to a self-contained HTML string with Tailwind via CDN.
 * Good enough for static export / handoff; can be replaced with a
 * compiled-CSS pipeline later.
 */
export function renderHtml(data: Data, title = "Exported page"): string {
  const body = renderToStaticMarkup(
    createElement(Render, { config: puckConfig, data })
  );
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escapeHtml(title)}</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <style>html,body{height:100%}body{font-family:ui-sans-serif,system-ui,-apple-system,Segoe UI,Roboto,sans-serif}</style>
</head>
<body>
${body}
</body>
</html>`;
}

function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, (c) =>
    c === "&"
      ? "&amp;"
      : c === "<"
        ? "&lt;"
        : c === ">"
          ? "&gt;"
          : c === '"'
            ? "&quot;"
            : "&#39;"
  );
}
