import { toDesignNextBoxes } from "../../commands/export/designNextAdapter";
import { strokeWidthToDocument } from "../../domain/documents/strokeWidthUnits";

import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

import {
  SKETCH_SCHEMA_VERSION,
  applyDocumentChange,
  type SketchDocument,
  type SketchItem,
} from "@/modules/dashboard/sketch/domain/documents";
import type { Stroke } from "@/modules/dashboard/sketch/domain/documents/appearance";
import { rectangleDefinition } from "@/modules/dashboard/sketch/items/rectangle/definition";
import { createDefaultShapeAppearance } from "@/modules/dashboard/sketch/items/defaultShapeAppearance";
import { ellipseDefinition } from "@/modules/dashboard/sketch/items/ellipse/definition";
import { createSketchOperationRegistry } from "@/modules/dashboard/sketch/operations/createSketchOperationRegistry";
import { createSketchDocumentStore } from "@/modules/dashboard/sketch/store/Document.store";
import SketchCanvas from "@/modules/dashboard/sketch/workspace/canvas/render/SketchCanvas";

import { COLORS } from "@/constants/constants";

import {
  isValidHexColor,
  sameColor,
  setItemAppearanceOperation,
} from "./definition";

const normalStroke: Stroke = {
  color: "#123456",
  width: 3,
  join: "round",
  miterLimit: 7,
  position: "outside",
  mode: "normal",
};

function rect(id: string, extra: Partial<SketchItem> = {}): SketchItem {
  return {
    ...rectangleDefinition.create({ id, center: { x: 100, y: 100 } }),
    rotationDegrees: 25,
    ...extra,
  } as SketchItem;
}

const textItem = {
  id: "T",
  type: "text",
  visible: true,
  transform: { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 },
  fill: "#000",
  stroke: null,
  text: "x",
  mode: "artistic",
  fontFamily: "Vazir",
  fontSize: 12,
  letterSpacing: 0,
} satisfies SketchItem;

const svgItem = {
  id: "S",
  type: "svg",
  visible: true,
  transform: { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 },
  markup: "<svg/>",
  viewBox: { x: 0, y: 0, width: 10, height: 10 },
} as unknown as SketchItem;

function createDocument(items?: SketchItem[]): SketchDocument {
  return {
    id: "appearance-test",
    schemaVersion: SKETCH_SCHEMA_VERSION,
    name: "Appearance",
    page: { width: 800, height: 600 },
    displayUnit: "mm",
    customFonts: [],
    items: items ?? [
      rect("A", { fill: "#D4000F", stroke: { ...normalStroke } }),
      rect("B", { fill: null, stroke: null }),
      {
        ...ellipseDefinition.create({ id: "E", center: { x: 300, y: 100 } }),
        fill: "#fff",
      },
      { ...rect("H"), visible: false },
      textItem,
      svgItem,
    ],
  };
}

const ctx = (document: SketchDocument) => ({ document, selectedIds: [] });
const build = (document: SketchDocument, payload: unknown) =>
  setItemAppearanceOperation.buildChange(ctx(document), payload);
const apply = (document: SketchDocument, payload: unknown) =>
  applyDocumentChange(document, build(document, payload)!);
const get = (document: SketchDocument, id: string) =>
  document.items.find((item) => item.id === id) as Extract<
    SketchItem,
    { type: "rectangle" }
  >;

describe("set-item-appearance: common validation", () => {
  it("is registered", () => {
    expect(createSketchOperationRegistry().has("set-item-appearance")).toBe(
      true,
    );
  });

  it("rejects malformed payloads", () => {
    const document = createDocument();
    const invalid: unknown[] = [
      undefined,
      null,
      {},
      { ids: [], target: "fill", value: "#fff" },
      { ids: ["A", "A"], target: "fill", value: "#fff" },
      { ids: [""], target: "fill", value: "#fff" },
      { ids: "A", target: "fill", value: "#fff" },
      { ids: ["A"], target: "opacity", value: 1 },
      { ids: ["A"], target: "fill" },
    ];
    for (const payload of invalid) {
      expect(build(document, payload)).toBeNull();
      expect(
        setItemAppearanceOperation.canExecute(ctx(document), payload),
      ).toBe(false);
    }
  });

  it("rejects missing, hidden and unsupported items atomically", () => {
    const document = createDocument();
    for (const ids of [
      ["X"],
      ["A", "X"],
      ["H"],
      ["A", "H"],
      ["T", "X"],
      ["S"],
      ["A", "S"],
    ]) {
      expect(build(document, { ids, target: "fill", value: "#3d56a0" })).toBe(
        null,
      );
    }
  });
});

describe("set-item-appearance: fill (A)", () => {
  it("replaces a text gradient even when choosing its current swatch and restores it on undo", () => {
    const textGradient = {
      x1: 0, y1: 0, x2: 1, y2: 1,
      stops: [{ offset: 0, color: "#000", opacity: 1 }, { offset: 1, color: "#fff", opacity: 1 }],
    };
    const source = createDocument([{ ...textItem, textGradient }]);
    const store = createSketchDocumentStore(source);
    const change = build(source, { ids: ["T"], target: "fill", value: "#000000" });
    store.getState().applyChange(change!, "fill");
    const item = store.getState().getDocument().items[0];
    expect(item.type === "text" && item.textGradient).toBeUndefined();
    store.getState().undo();
    expect(store.getState().getDocument().items[0]).toMatchObject({ textGradient });
  });
  it("changes a rectangle fill and keeps stroke / transform", () => {
    const document = createDocument();
    const change = build(document, {
      ids: ["A"],
      target: "fill",
      value: "#3d56a0",
    })!;
    expect(change.update).toHaveLength(1);

    const before = get(document, "A");
    const after = change.update![0] as typeof before;
    expect(after.fill).toBe("#3d56a0");
    expect(after.stroke).toBe(before.stroke);
    expect({ ...after, fill: before.fill }).toEqual(before);
  });

  it("removes fill with null (not 'none')", () => {
    const next = apply(createDocument(), {
      ids: ["A"],
      target: "fill",
      value: null,
    });
    expect(get(next, "A").fill).toBeNull();
    expect(get(next, "A").stroke).toEqual(normalStroke);
  });

  it("accepts every real COLORS constant (#rgb and #rrggbb) for fill and stroke", () => {
    expect(COLORS.some((color) => color.length === 4)).toBe(true);
    expect(COLORS.some((color) => color.length === 7)).toBe(true);
    for (const color of COLORS) {
      expect(isValidHexColor(color)).toBe(true);
      expect(isValidHexColor(color.toUpperCase())).toBe(true);
      const document = createDocument([
        rect("A", { fill: null, stroke: null }),
      ]);
      expect(
        get(apply(document, { ids: ["A"], target: "fill", value: color }), "A")
          .fill,
      ).toBe(color);
      expect(
        get(
          apply(document, { ids: ["A"], target: "stroke-color", value: color }),
          "A",
        ).stroke?.color,
      ).toBe(color);
    }
  });

  it("rejects invalid colors", () => {
    const document = createDocument();
    for (const value of ["none", "red", "#12", "#12345g", "", 5, "#1234567"]) {
      expect(build(document, { ids: ["A"], target: "fill", value })).toBe(null);
    }
  });

  it("no-op (also case-insensitive hex and #rgb vs #rrggbb) returns null", () => {
    const document = createDocument();
    expect(
      build(document, { ids: ["A"], target: "fill", value: "#d4000f" }),
    ).toBe(null);
    expect(
      build(document, { ids: ["E"], target: "fill", value: "#FFFFFF" }),
    ).toBe(null);
    expect(build(document, { ids: ["B"], target: "fill", value: null })).toBe(
      null,
    );
    expect(sameColor("#FFF", "#ffffff")).toBe(true);
  });

  it("multi fill updates only changed items in one change", () => {
    const document = createDocument();
    const change = build(document, {
      ids: ["A", "B", "E"],
      target: "fill",
      value: "#ffffff",
    })!;
    // E already #fff -> not included.
    expect(change.update!.map((item) => item.id)).toEqual(["A", "B"]);
  });

  it("does not mutate the previous document", () => {
    const document = createDocument();
    const snapshot = JSON.stringify(document);
    apply(document, { ids: ["A", "B"], target: "fill", value: "#3d56a0" });
    apply(document, { ids: ["A"], target: "stroke-color", value: "#111" });
    expect(JSON.stringify(document)).toBe(snapshot);
  });

  it("one history entry; undo/redo; SVG shows the fill", () => {
    const store = createSketchDocumentStore(createDocument());
    const change = build(store.getState().getDocument(), {
      ids: ["A", "B"],
      target: "fill",
      value: "#3d56a0",
    })!;
    store.getState().applyChange(change);
    expect(store.getState().history.past).toHaveLength(1);

    const markup = () =>
      renderToStaticMarkup(
        <SketchCanvas document={store.getState().getDocument()} />,
      );
    expect(markup().match(/fill="#3d56a0"/g)).toHaveLength(2);

    store.getState().undo();
    expect(get(store.getState().getDocument(), "A").fill).toBe("#D4000F");
    expect(markup()).not.toContain('fill="#3d56a0"');

    store.getState().redo();
    expect(get(store.getState().getDocument(), "B").fill).toBe("#3d56a0");
  });
});

describe("set-item-appearance: stroke (B)", () => {
  it("stroke-color keeps every other stroke field (hairline too)", () => {
    const hair: Stroke = { ...normalStroke, mode: "hairline" };
    const document = createDocument([rect("A", { stroke: hair })]);
    const nextDocument = apply(document, {
      ids: ["A"],
      target: "stroke-color",
      value: "#3D56A0",
    });
    expect(get(nextDocument, "A").stroke).toEqual({
      ...hair,
      color: "#3D56A0",
    });
    // Case-insensitive no-op.
    expect(
      build(nextDocument, {
        ids: ["A"],
        target: "stroke-color",
        value: "#3d56a0",
      }),
    ).toBeNull();
  });

  it("stroke-color null removes the stroke; on null stroke recreates from default", () => {
    const document = createDocument();
    expect(
      get(
        apply(document, { ids: ["A"], target: "stroke-color", value: null }),
        "A",
      ).stroke,
    ).toBeNull();
    expect(
      build(document, { ids: ["B"], target: "stroke-color", value: null }),
    ).toBeNull();

    const recreated = get(
      apply(document, { ids: ["B"], target: "stroke-color", value: "#3d56a0" }),
      "B",
    );
    expect(recreated.stroke).toEqual({
      ...createDefaultShapeAppearance().stroke!,
      color: "#3d56a0",
    });
    expect(
      build(document, { ids: ["A"], target: "stroke-color", value: "nope" }),
    ).toBeNull();
  });

  it("stroke-width: finite > 0, hairline -> normal, keeps other fields", () => {
    const hair: Stroke = { ...normalStroke, mode: "hairline" };
    const document = createDocument([
      rect("A", { stroke: hair }),
      rect("B", { stroke: null }),
    ]);
    for (const value of [0, -1, NaN, Infinity, "2"]) {
      expect(
        build(document, { ids: ["A"], target: "stroke-width", value }),
      ).toBeNull();
    }
    const next = get(
      apply(document, { ids: ["A"], target: "stroke-width", value: 3 }),
      "A",
    );
    // Same width as before but hairline -> normal is a real change.
    expect(next.stroke).toEqual({ ...hair, mode: "normal", width: 3 });
    expect(
      build(createDocument(), { ids: ["A"], target: "stroke-width", value: 3 }),
    ).toBeNull();
    // A null stroke cannot get a width.
    expect(
      build(document, { ids: ["B"], target: "stroke-width", value: 2 }),
    ).toBeNull();
  });

  it("stroke-join accepts only miter / round / bevel", () => {
    const document = createDocument();
    for (const value of ["arcs", "", null, 1]) {
      expect(
        build(document, { ids: ["A"], target: "stroke-join", value }),
      ).toBeNull();
    }
    expect(
      build(document, { ids: ["A"], target: "stroke-join", value: "round" }),
    ).toBeNull();
    const next = get(
      apply(document, { ids: ["A"], target: "stroke-join", value: "bevel" }),
      "A",
    );
    expect(next.stroke).toEqual({ ...normalStroke, join: "bevel" });
  });

  it("SVG output reflects stroke width / join; undo restores", () => {
    const store = createSketchDocumentStore(createDocument());
    store
      .getState()
      .applyChange(
        build(store.getState().getDocument(), {
          ids: ["A"],
          target: "stroke-width",
          value: 5,
        })!,
      );
    store
      .getState()
      .applyChange(
        build(store.getState().getDocument(), {
          ids: ["A"],
          target: "stroke-join",
          value: "bevel",
        })!,
      );
    expect(store.getState().history.past).toHaveLength(2);
    const svg = renderToStaticMarkup(
      <SketchCanvas document={store.getState().getDocument()} />,
    );
    expect(get(store.getState().getDocument(), "A").stroke?.width).toBe(5);
    // Outside alignment masks the inner half of the centered SVG stroke.
    expect(svg).toContain('stroke-width="10"');
    expect(svg).toContain('stroke-linejoin="bevel"');
    store.getState().undo();
    store.getState().undo();
    expect(get(store.getState().getDocument(), "A").stroke).toEqual(
      normalStroke,
    );
  });
});

it.each([0.4, 1, 2])("round-trips 0.02 cm at zoom %s with a canvas-only pixel minimum", zoom => {
  const shape = rectangleDefinition.create({id: "r", center: {x: 100, y: 100}});
  let doc = createDocument([shape]);
  const preview: number[] = [];
  for (const cm of [null, 0.01, 0.02]) {
    if (cm !== null) {
      doc = apply(doc, {ids: ["r"], target: "stroke-width", value: strokeWidthToDocument(cm, "cm")});
    }
    const markup = renderToStaticMarkup(
      <SketchCanvas document={doc} viewport={{zoom, offsetX: 0, offsetY: 0}} />,
    );
    const path = markup.match(/<path[^>]*stroke="#111"[^>]*>/)?.[0] ?? "";
    expect(path).toContain("mask=");
    const pixels = Number(path.match(/stroke-width="([^"]+)"/)?.[1]) / 2 *
      (path.includes("non-scaling-stroke") ? 1 : zoom);
    const actual = (cm ?? 0.02) * 96 / 2.54;
    expect(pixels).toBeCloseTo(Math.max(1, actual * zoom), 8);
    expect(toDesignNextBoxes(doc).boxes[0].strokeWidth).toBeCloseTo(actual, 8);
    preview.push(pixels * Number(path.match(/stroke-opacity="([^"]+)"/)?.[1] ?? 1));
  }
  expect(preview[1]).toBeLessThan(preview[0]);
  expect(preview[2]).toBeCloseTo(preview[0], 8);
});
