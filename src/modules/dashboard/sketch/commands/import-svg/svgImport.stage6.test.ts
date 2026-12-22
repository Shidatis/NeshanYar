import { DOMParser as XmlParser } from "@xmldom/xmldom";
import { resolveAssistantStrokes } from "./designNextSvgImport";
import { describe, expect, it, vi } from "vitest";

import { createSketchSession } from "@/modules/dashboard/sketch/application/editor/SketchSession";
import { selectAtDocumentPoint } from "@/modules/dashboard/sketch/workspace/canvas/canvasSelection";
import { createSketchOperationRegistry } from "@/modules/dashboard/sketch/operations/createSketchOperationRegistry";
import { resolveSketchVisualBounds } from "@/modules/dashboard/sketch/domain/transform/sketchVisualBoundsResolver";
import type { SketchDocument } from "@/modules/dashboard/sketch/domain/documents";
import {
  applySvgPaintDefaults,
  designNextBoxToSketchItem,
  type DesignNextImportedBox,
} from "./designNextSvgImport";
import { importSvgTextIntoSession } from "./importSvgIntoSession";
import { getMultiAppearance } from "../../workspace/canvasRight/multiAppearanceModel";
import { applyImportedSvgAppearance } from "../../workspace/canvasRight/appearanceModel";
import { formatStrokeWidth } from "../../domain/documents/strokeWidthUnits";

it("keeps the two diamond widths and joins independent of the three unstroked paths", () => {
  const item = designNextBoxToSketchItem(box({
    paintParts: [600, 350, 0, 0, 0].map((width, index) => ({
      index, scale: 1, fill: width ? null : "#ffaa00",
      strokeRef: width ? "gold" : undefined,
      stroke: width ? {
        width, color: "#ffaa00", mode: "normal", position: "outside",
        join: index ? "round" : "miter", miterLimit: 4,
      } : null,
    })),
  }), "diamond");
  const appearance = getMultiAppearance([item]);
  expect(appearance.hasStroke).toBe(true);
  expect(appearance.strokeWidth).toBe("mixed");
  expect(appearance.strokeJoin).toBe("mixed");
  expect(appearance.strokeWidths.map(w => formatStrokeWidth(w, "cm"))).toEqual(["0.6", "0.35"]);
  expect(item.importedAppearance?.parts?.filter(p => !p.stroke)).toHaveLength(3);
});

/**
 * Stage 6 SVG Import (DesignNext importSvgAdditive). DesignNext itself runs in
 * the browser (harness: boxes, export geometry, canvas); here: the Sketch side
 * of the adapter, incremental insertion, History, selection and editing.
 */
// A CorelDRAW-like object: 21000 user units = 210 mm, box in document px.
const MM = 96 / 25.4;
const box = (
  over: Partial<DesignNextImportedBox> = {},
): DesignNextImportedBox => ({
  id: 1,
  name: "Layer 1",
  x: 20 * MM,
  y: 20 * MM,
  width: 60 * MM,
  height: 40 * MM,
  viewBox: { x: 2000, y: 2000, width: 6000, height: 4000 },
  svgMarkup:
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="2000 2000 6000 4000" preserveAspectRatio="none"><path class="fil1" d="M2000 2000h6000v4000h-6000z"/></svg>',
  ...over,
});

const boxes = vi.hoisted(() => ({ value: [] as unknown[] }));
vi.mock("./designNextSvgImport", async (actual) => ({
  ...(await actual<typeof import("./designNextSvgImport")>()),
  importSvgWithDesignNext: vi.fn(async () => {
    if (!boxes.value.length) throw new Error("فایل SVG معتبر نیست.");
    return { boxes: boxes.value, status: "", page: { width: 100 * MM, height: 60 * MM } };
  }),
}));

const PAGE = { width: 793.7, height: 1122.5 };
const rect = {
  id: "R",
  type: "rectangle",
  name: "R",
  visible: true,
  parentId: null,
  size: { width: 50, height: 40 },
  fill: "#00aa00",
  stroke: null,
  transform: { a: 1, b: 0, c: 0, d: 1, e: 20, f: 20 },
};
const session = () =>
  createSketchSession({
    id: "doc",
    schemaVersion: 1,
    name: "t",
    page: PAGE,
    displayUnit: "mm",
    items: [rect],
    customFonts: [],
  } as unknown as SketchDocument);

describe("Stage 6: SVG Import (DesignNext adapter)", () => {
  it("keeps physical size and original coordinates: local space = SVG user space", () => {
    const item = designNextBoxToSketchItem(box(), "I");
    expect(item).toMatchObject({
      id: "I",
      type: "svg",
      visible: true,
      parentId: null,
      viewBox: box().viewBox,
      markup: box().svgMarkup,
    });
    const b = resolveSketchVisualBounds(item, { zoom: 1 });
    for (const [k, v] of Object.entries({
      x: 20 * MM,
      y: 20 * MM,
      width: 60 * MM,
      height: 40 * MM,
    }))
      expect(b[k as keyof typeof b]).toBeCloseTo(v, 9);
  });

  it("DesignNext rotation / flip about the box centre (Task Planner restore)", () => {
    const item = designNextBoxToSketchItem(box({ rotation: 90 }), "I");
    const b = resolveSketchVisualBounds(item, { zoom: 1 });
    expect(b.width).toBeCloseTo(40 * MM, 9);
    expect(b.height).toBeCloseTo(60 * MM, 9);
    expect(b.x + b.width / 2).toBeCloseTo(50 * MM, 9);
    expect(item.rotationDegrees).toBe(270);
    expect(
      designNextBoxToSketchItem(box({ flipX: true }), "F").transform.a,
    ).toBeLessThan(0);
  });

  it("adds to the existing document in one History step, keeps page and objects, selects the import", async () => {
    const s = session();
    boxes.value = [
      box(),
      box({
        id: 2,
        x: 100,
        viewBox: { x: 0, y: 0, width: 10, height: 10 },
        width: 30,
        height: 30,
      }),
    ];
    const before = s.documentStore.getState().getDocument();
    const ids = await importSvgTextIntoSession(s, "<svg/>", "a.svg");
    const after = s.documentStore.getState().getDocument();
    expect(after.items.length).toBe(3);
    expect(after.items[0]).toBe(before.items[0]);
    expect(after.page).toEqual(before.page);
    expect(s.editorStore.getState().selectedIds).toEqual(ids);
    s.documentStore.getState().undo();
    expect(s.documentStore.getState().getDocument().items).toEqual(
      before.items,
    );
    s.documentStore.getState().redo();
    expect(s.documentStore.getState().getDocument().items).toEqual(after.items);
  });

  it("replaces the current design only after a successful import and supports undo", async () => {
    const s = session();
    const before = s.documentStore.getState().getDocument();
    boxes.value = [box()];
    const ids = await importSvgTextIntoSession(s, "<svg/>", "replacement.svg", "replace");
    const opened = s.documentStore.getState().getDocument();
    expect(opened.page).toMatchObject({ width: 100 * MM, height: 60 * MM });
    expect(s.documentStore.getState().getDocument().items.map((item) => item.id)).toEqual(ids);
    expect(s.editorStore.getState().selectedIds).toEqual(ids);
    s.documentStore.getState().undo();
    expect(s.documentStore.getState().getDocument()).toEqual(before);
    s.documentStore.getState().redo();
    expect(s.documentStore.getState().getDocument()).toEqual(opened);
  });

  it("preserves assistant groups and each child stroke without selecting the group", async () => {
    const s = session();
    const groups = [{ id: "logo", name: "logo" }];
    boxes.value = [18, 16].map((width, index) =>
      box({ id: index + 1, groups, stroke: "#123456", strokeWidth: width }),
    );
    const ids = await importSvgTextIntoSession(s, "<svg/>", "ai.svg", "replace", undefined, "assistant");
    const items = s.documentStore.getState().getDocument().items;
    expect(s.editorStore.getState().selectedIds).toEqual([]);
    expect(ids).toEqual(["logo"]);
    expect(items.at(-1)).toMatchObject({ type: "group", id: "logo" });
    const children = items.filter(item => item.parentId === "logo");
    expect(children.map(item => getMultiAppearance([item]).strokeWidths)).toEqual([[18], [16]]);
  });

  it("aligns imported strokes independently and restores their source position on undo", async () => {
    const s = session();
    boxes.value = [box({ stroke: "#123456", strokeWidth: 3 })];
    const ids = await importSvgTextIntoSession(s, "<svg/>", "ai.svg", "replace", undefined, "assistant");
    const store = s.documentStore.getState();
    const read = () => getMultiAppearance(store.getDocument().items);
    expect(read().strokePosition).toBeUndefined();
    for (const value of ["outside", "inside"] as const) {
      await applyImportedSvgAppearance(s, ids, { target: "stroke-position", value });
      expect(read().strokePosition).toBe(value);
      expect(read().strokeWidths).toEqual([3]);
    }
    store.undo();
    expect(read().strokePosition).toBe("outside");
    store.undo();
    expect(read().strokePosition).toBeUndefined();
  });

  it("does not commit an assistant design cancelled during import", async () => {
    const s = session();
    const before = s.documentStore.getState().getDocument();
    boxes.value = [box()];
    const controller = new AbortController();
    const pending = importSvgTextIntoSession(s, "<svg/>", "assistant.svg", "append", controller.signal);
    controller.abort();
    await expect(pending).rejects.toMatchObject({ name: "AbortError" });
    expect(s.documentStore.getState().getDocument()).toBe(before);
  });

  it("a failed import leaves document and History untouched", async () => {
    const s = session();
    boxes.value = [];
    const before = s.documentStore.getState().getDocument();
    await expect(importSvgTextIntoSession(s, "x", "bad.svg")).rejects.toThrow(
      "فایل SVG معتبر نیست.",
    );
    expect(s.documentStore.getState().getDocument()).toBe(before);
  });

  it("imported objects are selectable (bbox hit test) and editable (move / resize / rotate / mirror)", async () => {
    const s = session();
    boxes.value = [box()];
    const [id] = await importSvgTextIntoSession(s, "<svg/>", "a.svg");
    s.editorStore.getState().clearSelection();
    const doc = s.documentStore.getState().getDocument();
    expect(
      selectAtDocumentPoint(
        doc,
        { x: 50 * MM, y: 40 * MM },
        s.editorStore.getState(),
      ),
    ).toBe(id);
    const reg = createSketchOperationRegistry();
    const apply = (op: string, payload: unknown) => {
      const st = s.documentStore.getState();
      const change = reg.buildChange(
        op,
        { document: st.getDocument(), selectedIds: [id] },
        payload,
      );
      expect(change).not.toBeNull();
      st.applyChange(change!);
    };
    const vb = () =>
      resolveSketchVisualBounds(
        s.documentStore.getState().getDocument().items[1],
        { zoom: 1 },
      );
    apply("move-selection", { dx: 10, dy: 5 });
    expect(vb().x).toBeCloseTo(20 * MM + 10, 6);
    apply("resize-selection", { targetWidth: 120 * MM, targetHeight: 80 * MM });
    expect(vb().width).toBeCloseTo(120 * MM, 6);
    apply("rotate-selection", { center: { x: 0, y: 0 }, angleDegrees: 30 });
    apply("mirror-selection", { axis: "horizontal" });
    expect(s.documentStore.getState().getDocument().items[1].type).toBe("svg");
  });

  it("text editing in progress blocks the import (nothing changes)", async () => {
    const s = session();
    vi.spyOn(s.textEdit, "getSnapshot").mockReturnValue({} as never);
    boxes.value = [box()];
    await expect(
      importSvgTextIntoSession(s, "<svg/>", "a.svg"),
    ).rejects.toThrow();
    expect(s.documentStore.getState().getDocument().items.length).toBe(1);
  });
  it("preserves convertedFromText metadata", () => {
    const item = designNextBoxToSketchItem(
      box({ convertedFromText: true }),
      "I",
    );

    expect(item.convertedFromText).toBe(true);
  });
});

describe("SVG paint defaults", () => {
  function root(attrs: Record<string, string>) {
    return {
      getAttribute: (name: string) => attrs[name] ?? null,
      setAttribute: (name: string, value: string) => { attrs[name] = value; },
    } as unknown as SVGSVGElement;
  }

  it("inherits black without adding a stroke", () => {
    const attrs: Record<string, string> = {};
    applySvgPaintDefaults(root(attrs));
    expect(attrs.fill).toBe("#000000");
    expect(attrs.stroke).toBeUndefined();
    expect(attrs["stroke-width"]).toBe("1");
  });

  it("uses one SVG user unit for a declared stroke with no width", () => {
    const attrs: Record<string, string> = { stroke: "red", fill: "none" };
    applySvgPaintDefaults(root(attrs));
    expect(attrs.stroke).toBe("red");
    expect(attrs.fill).toBe("none");
    expect(attrs["stroke-width"]).toBe("1");
  });

  it.each(["0", "0.001", "4"])("preserves explicit width %s and paint", width => {
    const attrs = { fill: "url(#g)", stroke: "none", "stroke-width": width };
    const before = { ...attrs };
    applySvgPaintDefaults(root(attrs));
    expect(attrs).toEqual(before);
  });
});

it("prefers shape strokes and inherits missing properties from the closest group", () => {
  const root = new XmlParser().parseFromString(
    '<svg xmlns="http://www.w3.org/2000/svg"><g stroke="#111" stroke-width="18"><g stroke="#222">' +
    '<path stroke="#333" stroke-width="16"/><circle stroke="none"/><rect stroke-width="0"/><ellipse/>' +
    '</g></g></svg>', "image/svg+xml",
  ).documentElement!;
  resolveAssistantStrokes(root as unknown as Element);
  const group = root.getElementsByTagName("g")[1];
  expect(Array.from(group.childNodes).map(node => {
    const el = node as unknown as Element;
    return [el.getAttribute("stroke"), el.getAttribute("stroke-width")];
  })).toEqual([["#333","16"],["none","18"],["#222","0"],["#222","18"]]);
  expect(root.getElementsByTagName("g").length).toBe(2);
});
