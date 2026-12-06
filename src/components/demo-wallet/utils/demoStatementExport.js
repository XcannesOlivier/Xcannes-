'use client';

const BASE_PRINT_STYLES = `
  * { box-sizing: border-box; }
  body { font-family: "Manrope", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; color: #111; padding: 24px; }
  h1 { font-size: 20px; margin: 0 0 8px; }
  h2 { font-size: 14px; margin: 16px 0 8px; }
  table { width: 100%; border-collapse: collapse; font-size: 12px; }
  th, td { overflow-wrap: anywhere; border-bottom: 1px solid #ddd; padding: 6px 8px; text-align: left; vertical-align: top; }
  th { background: #f5f5f5; font-weight: 600; }
  .meta { margin-bottom: 12px; font-size: 12px; }
  .meta div { margin-bottom: 2px; }
  .muted { color: #666; }
  .right { text-align: right; }
  .small { font-size: 11px; }
  @media print { body { padding: 0; } }
`;

export function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/\"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function buildDemoStatementHtml({ title, bodyHtml }) {
  const safeTitle = escapeHtml(title || 'XCANNES Statement');
  return `<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${safeTitle}</title>
    <style>${BASE_PRINT_STYLES}</style>
  </head>
  <body>${bodyHtml}</body>
</html>`;
}
