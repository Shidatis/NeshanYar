import { describe, expect, it } from "vitest";

import {
  SKETCH_SCHEMA_VERSION,
  type SketchDocument,
  type SketchItem,
} from "@/modules/dashboard/sketch/domain/documents";

import {
  transformPoint,
  translationMatrix,
} from "@/modules/dashboard/sketch/domain/transform/matrix";

import { rectangleDefinition } from "@/modules/dashboard/sketch/items/rectangle/definition";
import { ellipseDefinition } from "@/modules/dashboard/sketch/items/ellipse/definition";
import { createPolygonItem } from "@/modules/dashboard/sketch/items/polygon/definition";
import { starDefinition } from "@/modules/dashboard/sketch/items/star/definition";

import {
  hitTestDocument,
  hitTestItem,
} from "@/modules/dashboard/sketch/domain/hitTesting/hitTestDocument";

// ============================================
// Test fixtures
// ============================================

function createRectangle(id: string, x = 0, y = 0) {
  return {
    ...rectangleDefinition.create({
      id,
      center: { x: 50, y: 50 },
    }),
    size: {
      width: 100,
      height: 100,
    },
    transform: translationMatrix(x, y),
  };
}

function createDocument(items: SketchItem[]): SketchDocument {
  return {
    id: "hit-test-document",
    schemaVersion: SKETCH_SCHEMA_VERSION,
    name: "Hit Testing",
    page: {
      width: 800,
      height: 600,
    },
    displayUnit: "mm",
    items,
    customFonts: [],
  };
}

// ============================================
// Tests
// ============================================

describe("hitTestDocument", () => {
  it("returns null for an empty document", () => {
    const document = createDocument([]);

    expect(
      hitTestDocument(document, {
        x: 50,
        y: 50,
      }),
    ).toBeNull();
  });

  it("selects a rectangle under the pointer", () => {
    const rectangle = createRectangle("A");

    const document = createDocument([rectangle]);

    expect(
      hitTestDocument(document, {
        x: 50,
        y: 50,
      })?.id,
    ).toBe("A");
  });

  it("returns null when no shape is hit", () => {
    const document = createDocument([createRectangle("A")]);

    expect(
      hitTestDocument(document, {
        x: 500,
        y: 500,
      }),
    ).toBeNull();
  });

  it("selects the topmost overlapping item", () => {
    const bottom = createRectangle("bottom");
    const top = createRectangle("top");

    const document = createDocument([bottom, top]);

    expect(
      hitTestDocument(document, {
        x: 50,
        y: 50,
      })?.id,
    ).toBe("top");
  });

  it("respects changes in layer order", () => {
    const a = createRectangle("A");
    const b = createRectangle("B");

    const document = createDocument([b, a]);

    expect(
      hitTestDocument(document, {
        x: 50,
        y: 50,
      })?.id,
    ).toBe("A");
  });

  it("skips hidden items", () => {
    const bottom = createRectangle("bottom");

    const hidden = {
      ...createRectangle("hidden"),
      visible: false,
    };

    const document = createDocument([bottom, hidden]);

    expect(
      hitTestDocument(document, {
        x: 50,
        y: 50,
      })?.id,
    ).toBe("bottom");
  });

  it("works without fill and stroke", () => {
    const item = createRectangle("A");

    expect(item.fill).toBeNull();
    expect(item.stroke?.color).toBe("#111");
    expect(item.stroke?.width).toBe(0.288);

    expect(hitTestDocument(createDocument([item]), { x: 50, y: 50 })?.id).toBe(
      "A",
    );
  });

  it("supports ellipse geometry", () => {
    const ellipse = ellipseDefinition.create({
      id: "ellipse",
      center: { x: 200, y: 200 },
    });

    const center = transformPoint(ellipse.transform, {
      x: ellipse.size.width / 2,
      y: ellipse.size.height / 2,
    });

    expect(hitTestDocument(createDocument([ellipse]), center)?.id).toBe(
      "ellipse",
    );
  });

  it("supports triangle and pentagon", () => {
    for (const sides of [3, 5]) {
      const polygon = createPolygonItem(
        {
          id: `polygon-${sides}`,
          center: { x: 200, y: 200 },
        },
        sides,
      );

      const center = transformPoint(polygon.transform, {
        x: polygon.size.width / 2,
        y: polygon.size.height / 2,
      });

      expect(hitTestDocument(createDocument([polygon]), center)?.id).toBe(
        `polygon-${sides}`,
      );
    }
  });

  it("supports star geometry", () => {
    const star = starDefinition.create({
      id: "star",
      center: { x: 250, y: 250 },
    });

    const center = transformPoint(star.transform, {
      x: star.size.width / 2,
      y: star.size.height / 2,
    });

    expect(hitTestDocument(createDocument([star]), center)?.id).toBe("star");
  });

  it("rejects invalid pointer coordinates", () => {
    const document = createDocument([createRectangle("A")]);

    expect(
      hitTestDocument(document, {
        x: Number.NaN,
        y: 50,
      }),
    ).toBeNull();

    expect(
      hitTestDocument(document, {
        x: Infinity,
        y: 50,
      }),
    ).toBeNull();
  });

  it("does not mutate document items", () => {
    const document = createDocument([
      createRectangle("A"),
      createRectangle("B"),
    ]);

    const before = structuredClone(document);

    hitTestDocument(document, {
      x: 50,
      y: 50,
    });

    expect(document).toEqual(before);
  });

  it("skips invisible items in hitTestItem", () => {
    const item = {
      ...createRectangle("hidden"),
      visible: false,
    };

    expect(
      hitTestItem(item, {
        x: 50,
        y: 50,
      }),
    ).toBe(false);
  });
});
