import { describe, expect, it } from "vitest";

import { buildRulerTicks } from "@/modules/dashboard/sketch/application/viewport/ruler";

import {
  createViewportState,
  zoomViewportAt,
} from "@/modules/dashboard/sketch/application/viewport/viewport";

describe("Sketch Ruler Engine", () => {
  it("generates horizontal ticks", () => {
    const result = buildRulerTicks(
      createViewportState(),
      "horizontal",
      500,
      "mm",
    );

    expect(result.axis).toBe("horizontal");
    expect(result.ticks.length).toBeGreaterThan(0);
    expect(result.majorStep).toBeGreaterThan(0);
  });

  it("generates vertical ticks", () => {
    const result = buildRulerTicks(
      createViewportState(),
      "vertical",
      400,
      "mm",
    );

    expect(result.axis).toBe("vertical");
    expect(result.ticks.length).toBeGreaterThan(0);
  });

  it("keeps document zero at its screen position", () => {
    const viewport = {
      zoom: 2,
      offsetX: 75,
      offsetY: 30,
    };

    const result = buildRulerTicks(viewport, "horizontal", 500, "mm");

    const zero = result.ticks.find((tick) => tick.value === 0);

    expect(zero?.screenPosition).toBeCloseTo(75);
    expect(zero?.label).toBe("0");
  });

  it("follows horizontal pan", () => {
    const viewport = {
      zoom: 1,
      offsetX: 100,
      offsetY: 0,
    };

    const result = buildRulerTicks(viewport, "horizontal", 400, "mm");

    const zero = result.ticks.find((tick) => tick.value === 0);

    expect(zero?.screenPosition).toBe(100);
  });

  it("follows vertical pan", () => {
    const viewport = {
      zoom: 1,
      offsetX: 0,
      offsetY: 65,
    };

    const result = buildRulerTicks(viewport, "vertical", 300, "mm");

    const zero = result.ticks.find((tick) => tick.value === 0);

    expect(zero?.screenPosition).toBe(65);
  });

  it("generates negative ruler values", () => {
    const result = buildRulerTicks(
      {
        zoom: 1,
        offsetX: 150,
        offsetY: 0,
      },
      "horizontal",
      400,
      "mm",
    );

    expect(result.ticks.some((tick) => tick.value < 0)).toBe(true);
  });

  it("adapts major steps to zoom", () => {
    const initial = createViewportState();

    const zoomed = zoomViewportAt(initial, 4, { x: 0, y: 0 });

    const before = buildRulerTicks(initial, "horizontal", 500, "mm");

    const after = buildRulerTicks(zoomed, "horizontal", 500, "mm");

    expect(after.majorStep).toBeLessThan(before.majorStep);
  });

  it("supports millimeter units", () => {
    const result = buildRulerTicks(
      createViewportState(),
      "horizontal",
      500,
      "mm",
    );

    const zero = result.ticks.find((tick) => tick.value === 0);

    expect(result.unit).toBe("mm");
    expect(zero?.documentPosition).toBe(0);
  });

  it("supports centimeter units", () => {
    const result = buildRulerTicks(
      createViewportState(),
      "horizontal",
      500,
      "cm",
    );

    expect(result.unit).toBe("cm");

    const tick = result.ticks.find((item) => item.major && item.value > 0);

    expect(tick).toBeDefined();

    expect(tick!.documentPosition).toBeCloseTo((tick!.value * 96) / 2.54);
  });

  it("supports inch units", () => {
    const result = buildRulerTicks(
      createViewportState(),
      "horizontal",
      500,
      "inch",
    );

    expect(result.unit).toBe("inch");

    const oneInch = result.ticks.find((tick) => tick.major && tick.value === 1);

    expect(oneInch).toBeDefined();

    expect(oneInch!.documentPosition).toBe(96);
    expect(oneInch!.screenPosition).toBe(96);
  });

  it("creates major and minor ticks", () => {
    const result = buildRulerTicks(
      createViewportState(),
      "horizontal",
      500,
      "mm",
    );

    expect(result.ticks.some((tick) => tick.major)).toBe(true);

    expect(result.ticks.some((tick) => !tick.major)).toBe(true);

    expect(
      result.ticks
        .filter((tick) => !tick.major)
        .every((tick) => tick.label === undefined),
    ).toBe(true);
  });

  it("keeps all ticks inside visible bounds", () => {
    const result = buildRulerTicks(
      {
        zoom: 1.75,
        offsetX: -125,
        offsetY: 20,
      },
      "horizontal",
      600,
      "mm",
    );

    expect(
      result.ticks.every(
        (tick) =>
          tick.screenPosition >= -1e-7 && tick.screenPosition <= 600 + 1e-7,
      ),
    ).toBe(true);
  });

  it("returns no ticks for zero length", () => {
    const result = buildRulerTicks(
      createViewportState(),
      "horizontal",
      0,
      "mm",
    );

    expect(result.ticks).toEqual([]);
  });

  it("does not modify viewport state", () => {
    const viewport = createViewportState();

    buildRulerTicks(viewport, "horizontal", 400, "mm");

    expect(viewport).toEqual({
      zoom: 1,
      offsetX: 0,
      offsetY: 0,
    });
  });

  it("rejects invalid ruler length", () => {
    expect(() =>
      buildRulerTicks(createViewportState(), "horizontal", -100, "mm"),
    ).toThrow("Invalid ruler length");
  });

  it("rejects invalid viewport zoom", () => {
    expect(() =>
      buildRulerTicks(
        {
          zoom: 0,
          offsetX: 0,
          offsetY: 0,
        },
        "horizontal",
        500,
        "mm",
      ),
    ).toThrow();
  });
});
