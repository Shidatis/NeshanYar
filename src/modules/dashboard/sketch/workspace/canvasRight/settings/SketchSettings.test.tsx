import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

import { createSketchSession } from "@/modules/dashboard/sketch/application/editor/SketchSession";
import {
  SKETCH_SCHEMA_VERSION,
  type SketchItem,
} from "@/modules/dashboard/sketch/domain/documents";
import { rectangleDefinition } from "@/modules/dashboard/sketch/items/rectangle/definition";
import { useSketchStore } from "@/modules/dashboard/sketch/store/Sketch.store";
import { selectAtDocumentPoint } from "@/modules/dashboard/sketch/workspace/canvas/canvasSelection";
import SketchLayers from "@/modules/dashboard/sketch/workspace/layers/SketchLayers";
import {
  applyLayerSelectionChange,
  setLayerVisibility,
} from "@/modules/dashboard/sketch/workspace/layers/layersModel";

import SketchSettings from "./SketchSettings";
import {
  commitItemName,
  createNameDraftController,
  getSettingsItem,
} from "./settingsModel";

// ============================================
// Fixtures
// ============================================

function rect(id: string, name: string, x: number): SketchItem {
  return {
    ...rectangleDefinition.create({ id, center: { x, y: 100 } }),
    name,
  };
}

const textItem: SketchItem = {
  id: "T",
  type: "text",
  name: "Title",
  visible: true,
  transform: { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 },
  fill: "#000",
  stroke: {
    color: "#123456",
    width: 2,
    join: "round",
    miterLimit: 4,
    position: "outside",
    mode: "hairline",
  },
  text: "Hello",
  mode: "artistic",
  fontFamily: "Vazir",
  fontSize: 24,
  letterSpacing: 1,
};

const svgItem = {
  id: "S",
  type: "svg",
  visible: true,
  transform: { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 },
  markup: "<svg/>",
  viewBox: { x: 0, y: 0, width: 10, height: 10 },
} as SketchItem;

const pathItem = {
  id: "P",
  type: "path",
  visible: true,
  transform: { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 },
  fill: null,
  stroke: null,
  geometry: { commands: [], fillRule: "nonzero" },
} as unknown as SketchItem;

function createSession(extra: SketchItem[] = []) {
  return createSketchSession({
    id: "settings-test",
    schemaVersion: SKETCH_SCHEMA_VERSION,
    name: "Settings",
    page: { width: 800, height: 600 },
    displayUnit: "mm",
    customFonts: [],
    items: [rect("A", "Alpha", 100), rect("B", "Beta", 400), ...extra],
  });
}

type Session = ReturnType<typeof createSession>;

const render = (session: Session) =>
  renderToStaticMarkup(<SketchSettings session={session} />);

function nameInputValue(html: string): string | null {
  const input = (html.match(/<input[^>]*>/g) ?? []).find((tag) =>
    /placeholder="نام لایه را وارد کنید"/.test(tag),
  );
  if (!input) return null;
  return /value="([^"]*)"/.exec(input)?.[1] ?? "";
}

const history = (session: Session) => session.documentStore.getState().history;
const item = (session: Session, id: string) =>
  session.documentStore
    .getState()
    .getDocument()
    .items.find((item) => item.id === id)!;

function legacySnapshot() {
  const state = useSketchStore.getState();
  return JSON.stringify({ items: state.items, selectedIds: state.selectedIds });
}

const EMPTY = "لطفا آیتم جدید اضافه کنید";
const MULTI = "چند آیتم انتخاب شده است";

// ============================================
// Settings <-> Document / Selection
// ============================================

describe("SketchSettings (SketchSession)", () => {
  it("shows the selected item from the Document store", () => {
    const session = createSession();
    session.editorStore.getState().selectItems(["B"], "replace");

    expect(nameInputValue(render(session))).toBe("Beta");
  });

  it("follows Canvas and Layers selection", () => {
    const session = createSession();
    const document = session.documentStore.getState().getDocument();

    selectAtDocumentPoint(
      document,
      { x: 100, y: 100 },
      session.editorStore.getState(),
    );
    expect(nameInputValue(render(session))).toBe("Alpha");

    applyLayerSelectionChange(session, new Set(["B"]), ["B", "A"]);
    expect(nameInputValue(render(session))).toBe("Beta");
  });

  it("shows the empty / multi selection messages", () => {
    const session = createSession();
    let html = render(session);
    expect(html).toContain(EMPTY);
    expect(nameInputValue(html)).toBeNull();

    session.editorStore.getState().selectItems(["A", "B"], "replace");
    html = render(session);
    expect(html).toContain(MULTI);
    expect(nameInputValue(html)).toBeNull();
  });

  it("never shows a deleted or hidden item", () => {
    expect(
      getSettingsItem(createSession().documentStore.getState().getDocument(), [
        "missing",
      ]),
    ).toBeUndefined();

    const session = createSession();
    session.editorStore.getState().selectItems(["A"], "replace");
    setLayerVisibility(session, "A", false);
    expect(render(session)).toContain(EMPTY);

    const document = session.documentStore.getState().getDocument();
    expect(getSettingsItem(document, ["A"])).toBeUndefined();

    session.documentStore.getState().applyChange({ remove: ["B"] });
    expect(
      getSettingsItem(session.documentStore.getState().getDocument(), ["B"]),
    ).toBeUndefined();
  });

  it("rename shows in Settings and Layers; undo/redo restore it", () => {
    const session = createSession();
    session.editorStore.getState().selectItems(["A"], "replace");

    expect(commitItemName(session, "A", "Renamed")).toBe(true);
    expect(history(session).past).toHaveLength(1);
    expect(session.editorStore.getState().selectedIds).toEqual(["A"]);
    expect(nameInputValue(render(session))).toBe("Renamed");
    expect(renderToStaticMarkup(<SketchLayers session={session} />)).toContain(
      "Renamed",
    );

    session.documentStore.getState().undo();
    expect(nameInputValue(render(session))).toBe("Alpha");
    session.documentStore.getState().redo();
    expect(nameInputValue(render(session))).toBe("Renamed");
  });

  it("text / appearance / reset / mirror / weld controls are disabled read-only views", () => {
    const session = createSession([textItem]);
    session.editorStore.getState().selectItems(["T"], "replace");
    const html = render(session);

    expect(nameInputValue(html)).toBe("Title");
    // Text value readable but disabled.
    const textInput = (html.match(/<input[^>]*>/g) ?? []).find((tag) =>
      /placeholder="متن را وارد کنید"/.test(tag),
    )!;
    expect(textInput).toMatch(/value="Hello"/);
    expect(textInput).toMatch(/disabled=""/);
    expect(html).toContain("فاصله حروف: 1");
    // Stroke values from the new model (join, mode, miterLimit, scale).
    expect(html).toContain("خط مویی");
    expect(html).toContain("Miter: 4");
    expect(html).toContain("مقیاس با شیء: بله");

    const reset = (html.match(/<button[^>]*>/g) ?? ([] as string[])).find(
      (button) => button.includes("بازنشانی"),
    );
    expect(reset).toMatch(/disabled=""/);
    for (const text of [
      "آینه افقی",
      "آینه عمودی",
      "تبدیل به منحنی",
      "بارگذاری فونت دلخواه",
      "تبدیل حاشیه به شکل",
      "جوش دادن",
      "جدا کردن اجزا",
    ]) {
      const index = html.indexOf(text);
      expect(index).toBeGreaterThan(-1);
      const open = html.lastIndexOf("<button", index);
      expect(html.slice(open, html.indexOf(">", open))).toMatch(/disabled=""/);
    }
  });

  it("appearance: fill / stroke color / width / join enabled only for shapes; the rest stay disabled", () => {
    const fieldDisabled = (html: string, label: string) => {
      const index = html.indexOf(`>${label}</label>`);
      expect(index).toBeGreaterThan(-1);
      const open = html.lastIndexOf('class="field-frame ', index);
      return html
        .slice(open, html.indexOf('"', open + 7))
        .includes("opacity-55!");
    };
    const enabled = [
      "رنگ داخلی",
      "رنگ حاشیه",
      "ضخامت حاشیه (px)",
      "گوشه حاشیه",
    ];

    const session = createSession([textItem]);
    session.editorStore.getState().selectItems(["T"], "replace");
    let html = render(session);
    for (const label of [...enabled, "موقعیت حاشیه"]) {
      expect(fieldDisabled(html, label)).toBe(true);
    }

    session.editorStore.getState().selectItems(["A"], "replace");
    html = render(session);
    for (const label of enabled) expect(fieldDisabled(html, label)).toBe(false);
    expect(fieldDisabled(html, "موقعیت حاشیه")).toBe(true);
    for (const text of ["تبدیل حاشیه به شکل", "جوش دادن", "جدا کردن اجزا"]) {
      const open = html.lastIndexOf("<button", html.indexOf(text));
      expect(html.slice(open, html.indexOf(">", open))).toMatch(/disabled=""/);
    }
  });

  it("null stroke renders without crash", () => {
    const session = createSession([{ ...textItem, id: "N", stroke: null }]);
    session.editorStore.getState().selectItems(["N"], "replace");
    expect(() => render(session)).not.toThrow();
  });

  it("svg and path items render without crash", () => {
    const session = createSession([svgItem, pathItem]);
    for (const id of ["S", "P"]) {
      session.editorStore.getState().selectItems([id], "replace");
      const html = render(session);
      expect(nameInputValue(html)).toBe("");
    }
  });

  it("active Settings files have no legacy store dependency", () => {
    for (const file of [
      "SketchSettings.tsx",
      "SketchLayerSettings.tsx",
      "SketchAppearanceSettings.tsx",
      "settingsModel.ts",
      "tabs/DesignTab.tsx",
    ]) {
      const source = readFileSync(join(__dirname, file), "utf8");
      expect(source).not.toMatch(/useSketchStore/);
      expect(source).not.toMatch(/store\/Sketch\.store/);
      expect(source).not.toMatch(/store\/Sketch\.types/);
      expect(source).not.toMatch(/setTextPreview|updateItem|resetSelectedItem/);
    }
  });

  it("Settings usage never mutates the legacy store", () => {
    const before = legacySnapshot();
    const session = createSession([textItem]);
    session.editorStore.getState().selectItems(["T"], "replace");
    render(session);
    commitItemName(session, "T", "X");
    session.documentStore.getState().undo();
    expect(legacySnapshot()).toBe(before);
  });
});

// ============================================
// Name draft lifecycle (controller used by LayerNameField)
// ============================================

describe("layer name draft", () => {
  function setup() {
    const session = createSession();
    session.editorStore.getState().selectItems(["A"], "replace");
    const controller = createNameDraftController("A", (id, name) =>
      commitItemName(session, id, name),
    );
    return { session, controller };
  }

  it("typing does not create history; Enter commits once; following Blur is a no-op", () => {
    const { session, controller } = setup();
    for (const value of ["A", "Al", "Alp", "Alph", "Alpha2"]) {
      controller.change(value);
    }
    expect(history(session).past).toHaveLength(0);

    expect(controller.commit()).toBe(true); // Enter
    expect(controller.commit()).toBe(false); // Blur
    expect(history(session).past).toHaveLength(1);
    expect(item(session, "A").name).toBe("Alpha2");
  });

  it("Blur commits", () => {
    const { session, controller } = setup();
    controller.change("Blurred");
    controller.commit();
    expect(item(session, "A").name).toBe("Blurred");
    expect(history(session).past).toHaveLength(1);
  });

  it("Escape cancels and the following Blur does not commit", () => {
    const { session, controller } = setup();
    controller.change("Discard");
    controller.cancel(); // Escape
    expect(controller.getDraft()).toBeNull();
    expect(controller.commit()).toBe(false); // Blur
    expect(history(session).past).toHaveLength(0);
    expect(item(session, "A").name).toBe("Alpha");
  });

  it("committing the same name creates no history", () => {
    const { session, controller } = setup();
    controller.change("Alpha");
    controller.commit();
    expect(history(session).past).toHaveLength(0);
  });

  it("A's draft is never applied to B after a selection change", () => {
    const { session, controller } = setup();
    controller.change("ForA");

    // Selection moves to B before the draft is committed.
    session.editorStore.getState().selectItems(["B"], "replace");
    controller.commit(); // blur / unmount of A's field

    expect(item(session, "A").name).toBe("ForA");
    expect(item(session, "B").name).toBe("Beta");
    expect(session.editorStore.getState().selectedIds).toEqual(["B"]);
  });

  it("stale draft for a deleted item is dropped safely", () => {
    const { session, controller } = setup();
    controller.change("Gone");
    session.documentStore.getState().applyChange({ remove: ["A"] });
    const pastBefore = history(session).past.length;

    expect(() => controller.commit()).not.toThrow();
    expect(history(session).past).toHaveLength(pastBefore);
    expect(item(session, "B").name).toBe("Beta");
  });

  it("external rename (undo / Layers) while not editing shows the document value", () => {
    const { session, controller } = setup();
    commitItemName(session, "A", "External");
    expect(controller.getDraft()).toBeNull();
    // Field displays draft ?? item.name.
    expect(controller.getDraft() ?? item(session, "A").name).toBe("External");
    session.documentStore.getState().undo();
    expect(controller.getDraft() ?? item(session, "A").name).toBe("Alpha");
  });
});
