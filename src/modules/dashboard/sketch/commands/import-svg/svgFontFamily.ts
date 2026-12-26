import { TEXT_DEFAULT_FONT_FAMILY } from "../../domain/text/textMetrics";
import { SKETCH_FONTS } from "../../constants/SketchFonts";

const families = new Map<string, string>(
  SKETCH_FONTS.map(({ id }) => [id.toLowerCase(), id]),
);
function nastaliqFace(key: string) {
  const compact = key.replace(/[\s_'’‘.\u200c\u200d-]/g, "").replace(/ي/g, "ی");
  // Use the installed Persian face for unavailable Nastaliq variants.
  return /^(?:(?:iran|noto)?nast(?:a|e)l(?:i|ee)[qk](?:urdu|v?304)?(?:regular)?|(?:ایران)?نستعلیق)$/.test(compact)
    ? "IranNastaliq 3.04"
    : undefined;
}
families.set("vazir bold", "Vazir Bold");

export function svgFontFamily(family: string | null, weight?: string | null) {
  const bold = /^(bold|bolder)$/i.test(weight?.trim() ?? "") || Number(weight) >= 600;
  for (const raw of family?.split(",") ?? []) {
    const key = raw.trim().replace(/^['"]|['"]$/g, "").toLowerCase();
    const face = families.get(key) ?? nastaliqFace(key);
    if (!face) continue;
    return bold ? families.get(key + " bold") ?? face : face;
  }
  return TEXT_DEFAULT_FONT_FAMILY;
}
