import { expect, it } from "vitest";
import { svgFontFamily } from "./svgFontFamily";
import { resolveTextFontFamilyCss } from "../../domain/text/textMetrics";

it.each(["Nastaliq", "Iran Nastaliq", "Nasta'liq", "Nastaleeq", "Noto Nastaliq Urdu", "ایران نستعلیق", "نستعلیق", "IranNastaliq-v304-Regular", "IranNastaliq 3.04"])(
  "resolves %s before fallback and quotes its numeric version in SVG",
  name => {
    const face = svgFontFamily(`"${name}", Vazir`);
    expect(face).toBe("IranNastaliq 3.04");
    expect(resolveTextFontFamilyCss(face)).toContain('"IranNastaliq 3.04"');
  },
);

it("uses available real faces for inherited SVG font weights", () => {
  expect(svgFontFamily('Missing, "vazir"', "700")).toBe("Vazir Bold");
  expect(svgFontFamily("Vazir", "bold")).toBe("Vazir Bold");
  expect(svgFontFamily("Vazir", "400")).toBe("Vazir");
  expect(svgFontFamily("Vazirmatn, Vazir", "900")).toBe("Vazirmatn");
  expect(svgFontFamily("IranNastaliq")).toBe("IranNastaliq 3.04");
});
