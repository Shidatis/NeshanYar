import { describe, expect, it } from "vitest";

import { getPricingInitialValues } from "../../PricingForm.defaults";
import { mapPricingInputToFormValues } from "../../PricingForm.hydration";
import { buildPaintPayload, canUsePaint } from "./Paint.payload";

describe("paint availability and payload", () => {
  it.each(["SimpleIron", "RingIron", "VacuumIronRing"])(
    "keeps paint available for %s",
    (category) => {
      const values = getPricingInitialValues();
      values.boardType = { id: category, label: category };
      values.modules.paint = { enabled: true, color: "سفید" };

      expect(canUsePaint(category, null)).toBe(true);
      expect(buildPaintPayload(values)).toEqual({ color: "سفید" });
    },
  );

  it.each(["Single", "Double"] as const)(
    "uses the shared Cut material in %s mode",
    (layerMode) => {
      const values = getPricingInitialValues();
      values.boardType = { id: "Cut", label: "برش" };
      values.layerMode = layerMode;
      values.modules.material.layer1.material.materialName = "آهن";
      values.modules.paint = { enabled: true, color: "سفید" };

      expect(canUsePaint("Cut", "آهن")).toBe(true);
      expect(buildPaintPayload(values)).toEqual({ color: "سفید" });

      values.modules.material.layer1.material.materialName = "استیل";
      expect(canUsePaint("Cut", "استیل")).toBe(false);
      expect(buildPaintPayload(values)).toBeNull();
    },
  );

  it("omits paint for Cut when the material, activation or color is missing", () => {
    const values = getPricingInitialValues();
    values.boardType = { id: "Cut", label: "برش" };
    values.modules.paint = { enabled: true, color: "سفید" };
    expect(buildPaintPayload(values)).toBeNull();

    values.modules.material.layer1.material.materialName = "آهن";
    values.modules.paint.enabled = false;
    expect(buildPaintPayload(values)).toBeNull();

    values.modules.paint = { enabled: true, color: null };
    expect(buildPaintPayload(values)).toBeNull();
  });

  it("restores saved Cut iron paint and includes it in the payload", () => {
    const values = mapPricingInputToFormValues(
      {
        category: "Cut",
        layerMode: "Double",
        layer1: { material: { materialName: "آهن" } },
        paint: { color: "سفید" },
      },
      getPricingInitialValues(),
      [{ value: "Cut", label: "برش" }],
    );

    expect(values.modules.paint).toEqual({ enabled: true, color: "سفید" });
    expect(buildPaintPayload(values)).toEqual({ color: "سفید" });
  });
});
