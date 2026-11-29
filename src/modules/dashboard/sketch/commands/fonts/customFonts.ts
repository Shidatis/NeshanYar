import { get, setMany } from "idb-keyval";
import type { CustomFont } from "../../domain/documents/document";
import { registerFontSource } from "../../domain/text/curves/fontSource";
import { loadFont } from "../../domain/text/curves/fontLoader";

const loaded = new Map<string, Promise<void>>();

async function activateFont(font: CustomFont, buffer: ArrayBuffer): Promise<void> {
  const existing = loaded.get(font.assetId);
  if (existing) return existing;
  const promise = (async () => {
    const url = URL.createObjectURL(new Blob([buffer]));
    try {
      registerFontSource(font.family, url);
      await loadFont(font.family);
      const face = await new FontFace(font.family, buffer).load();
      document.fonts.add(face);
      const { refreshDesignNextTextFont } = await import("../convert-to-curves/designNextTextLayout");
      refreshDesignNextTextFont(font.family);
    } catch (error) {
      URL.revokeObjectURL(url);
      throw error;
    }
  })();
  loaded.set(font.assetId, promise);
  try { await promise; } catch (error) { loaded.delete(font.assetId); throw error; }
}

export async function uploadCustomFont(file: File): Promise<CustomFont> {
  if (!/\.(ttf|otf)$/i.test(file.name)) throw new Error("فایل فونت باید TTF یا OTF باشد.");
  if (!file.size || file.size > 20 * 1024 * 1024) throw new Error("فایل فونت خالی است یا بیشتر از 20 مگابایت حجم دارد.");
  const buffer = await file.arrayBuffer();
  const digest = await crypto.subtle.digest("SHA-256", buffer);
  const hash = Array.from(new Uint8Array(digest), (n) => n.toString(16).padStart(2, "0")).join("");
  const name = file.name.replace(/\.[^.]+$/, "").replace(/["'\\\r\n]/g, " ").trim();
  const assetId = "sketch-font:" + hash;
  const font = await get<CustomFont>(assetId + ":meta") ??
    { family: name + " " + hash.slice(0, 8), assetId };
  await activateFont(font, buffer);
  await setMany([[font.assetId, buffer], [font.assetId + ":meta", font]]);
  return font;
}

export async function restoreCustomFonts(fonts: readonly CustomFont[]): Promise<void> {
  await Promise.all(fonts.map(async (font) => {
    if (loaded.has(font.assetId)) return loaded.get(font.assetId);
    const buffer = await get<ArrayBuffer>(font.assetId);
    if (!buffer) throw new Error("فایل فونت «" + font.family + "» در این مرورگر موجود نیست؛ دوباره آن را بارگذاری کنید.");
    await activateFont(font, buffer);
  }));
}
