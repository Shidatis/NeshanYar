export function normalizeEditorValue(html: string): string {
  // Media and empty tables are editable content even when they have no text.
  if (/<(?:table|img|video|audio|iframe|hr)\b/i.test(html)) return html;
  const text = html.replace(/<[^>]*>/g, "").replace(/&nbsp;/gi, " ").replace(/\u200B/g, "").trim();
  return text ? html : "";
}
