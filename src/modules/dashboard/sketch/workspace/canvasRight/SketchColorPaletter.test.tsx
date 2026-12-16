import { describe, expect, it } from "vitest";
import { groupSelectionOperation } from "../../operations/group-selection/definition";
import { applyAppearance } from "./appearanceModel";
import { renderToStaticMarkup } from "react-dom/server";

import { createSketchSession } from "@/modules/dashboard/sketch/application/editor/SketchSession";
import {
  SKETCH_SCHEMA_VERSION,
  type SketchItem,
} from "@/modules/dashboard/sketch/domain/documents";
import { rectangleDefinition } from "@/modules/dashboard/sketch/items/rectangle/definition";
import { ellipseDefinition } from "@/modules/dashboard/sketch/items/ellipse/definition";
import { useSketchStore } from "@/modules/dashboard/sketch/store/Sketch.store";
import SketchCanvas from "@/modules/dashboard/sketch/workspace/canvas/render/SketchCanvas";
import SketchSettings from "./settings/SketchSettings";

import SketchColorPalette, {
  PALETTE_UNSUPPORTED_MESSAGE,
  applyPaletteColor,
  isContextMenuPress,
} from "./SketchColorPaletter";

// NOTE: no DOM test environment. Clicks are not simulated; tests call
// the same production handler (applyPaletteColor) the swatches use and
// render the real palette via SSR. Source checks pin the wiring
// (onPress -> left/fill, onContextMenu + preventDefault -> right/stroke).

const COLORS = ["#fff", "#3d56a0", "#d4000f"];

const textItem = {
  id: "T",
  type: "text",
  name: "Title",
  visible: true,
  transform: { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 },
  fill: "#000",
  stroke: null,
  text: "Hello",
  mode: "artistic",
  fontFamily: "Vazir",
  fontSize: 24,
  letterSpacing: 1,
} as SketchItem;

function createSession() {
  return createSketchSession({
    id: "palette",
    schemaVersion: SKETCH_SCHEMA_VERSION,
    name: "Palette",
    page: { width: 800, height: 600 },
    displayUnit: "mm",
    customFonts: [],
    items: [
      {
        ...rectangleDefinition.create({ id: "A", center: { x: 100, y: 100 } }),
        fill: "#FFFFFF",
      },
      {
        ...ellipseDefinition.create({ id: "E", center: { x: 300, y: 100 } }),
        fill: "#fff",
      },
      textItem,
      {
        id: "P", type: "path", visible: true, transform: textItem.transform,
        fill: "#fff", stroke: null,
        geometry: { d: "M0 0H1V1Z", viewBox: { x: 0, y: 0, width: 1, height: 1 }, fillRule: "nonzero" },
      },
    ],
  });
}
type Session = ReturnType<typeof createSession>;

const render = (session: Session) =>
  renderToStaticMarkup(
    <SketchColorPalette session={session} colors={COLORS} />,
  );
const item = (session: Session, id: string) =>
  session.documentStore
    .getState()
    .getDocument()
    .items.find((i) => i.id === id) as Extract<
    SketchItem,
    { type: "rectangle" }
  >;
const past = (session: Session) =>
  session.documentStore.getState().history.past;
const buttons = (html: string) =>
  html.match(/<button[^>]*>/g) ?? ([] as string[]);

describe("SketchColorPalette (SketchSession)", () => {
  it("paints nested group members and their outlines with one undo per change", () => {
    const session = createSession();
    for (const [ids, groupId] of [
      [["A", "E"], "inner"],
      [["inner", "T"], "outer"],
    ] as const) {
      session.documentStore
        .getState()
        .applyChange(
          groupSelectionOperation.buildChange(
            {
              document: session.documentStore.getState().getDocument(),
              selectedIds: [...ids],
            },
            { groupId },
          )!,
        );
    }
    session.editorStore.getState().selectItems(["outer"]);
    const before = session.documentStore.getState().getDocument();
    const count = past(session).length;
    expect(applyPaletteColor(session, "#d4000f", "left")).toBe("applied");
    for (const id of ["A", "E", "T"])
      expect(item(session, id).fill).toBe("#d4000f");
    expect(past(session)).toHaveLength(count + 1);
    expect(session.editorStore.getState().selectedIds).toEqual(["outer"]);
    session.documentStore.getState().undo();
    expect(session.documentStore.getState().getDocument()).toEqual(before);
    session.documentStore.getState().redo();
    expect(applyPaletteColor(session, "#3d56a0", "right")).toBe("applied");
    expect(
      applyAppearance(session, ["outer"], { target: "stroke-width", value: 5 }),
    ).toBe("applied");
    for (const id of ["A", "E", "T"]) {
      expect(item(session, id).stroke?.color).toBe("#3d56a0");
      expect(item(session, id).stroke?.width).toBe(5);
    }
  });
  it("renders the no-color button first; disabled without selection", () => {
    const html = render(createSession());
    const list = buttons(html);
    expect(list).toHaveLength(COLORS.length + 1);
    expect(list[0]).toContain("حذف رنگ داخلی");
    for (const button of list) expect(button).toMatch(/disabled=""/);
    expect(html).toContain('aria-label="پالت رنگ داخلی"');
  });

  it("left click sets fill on a multi-selection: one history entry, selection kept", () => {
    const session = createSession();
    session.editorStore.getState().selectItems(["A", "E"], "replace");
    const strokeBefore = item(session, "A").stroke;

    expect(applyPaletteColor(session, "#3d56a0", "left")).toBe("applied");
    expect(item(session, "A").fill).toBe("#3d56a0");
    expect(item(session, "E").fill).toBe("#3d56a0");
    expect(item(session, "A").stroke).toEqual(strokeBefore);
    expect(past(session)).toHaveLength(1);
    expect(session.editorStore.getState().selectedIds).toEqual(["A", "E"]);

    // Settings and Canvas reflect the same document.
    const document = session.documentStore.getState().getDocument();
    expect(
      renderToStaticMarkup(<SketchCanvas document={document} />).match(
        /fill="#3d56a0"/g,
      ),
    ).toHaveLength(2);
    session.editorStore.getState().selectItems(["A"], "replace");
    expect(() =>
      renderToStaticMarkup(<SketchSettings session={session} />),
    ).not.toThrow();

    session.documentStore.getState().undo();
    expect(item(session, "E").fill).toBe("#fff");
  });

  it("right click sets stroke color only", () => {
    const session = createSession();
    session.editorStore.getState().selectItems(["A"], "replace");
    const before = item(session, "A");
    applyPaletteColor(session, "#d4000f", "right");
    const after = item(session, "A");
    expect(after.fill).toBe(before.fill);
    expect(after.stroke).toEqual({ ...before.stroke, color: "#d4000f" });
  });

  it("no-color: left removes fill, right removes stroke", () => {
    const session = createSession();
    session.editorStore.getState().selectItems(["A"], "replace");
    applyPaletteColor(session, null, "left");
    expect(item(session, "A").fill).toBeNull();
    expect(item(session, "A").stroke).not.toBeNull();
    applyPaletteColor(session, null, "right");
    expect(item(session, "A").stroke).toBeNull();
    expect(past(session)).toHaveLength(2);
  });

  it("mixed / unsupported selection is rejected with a visible reason", () => {
    const session = createSession();
    session.editorStore.getState().selectItems(["A", "P"], "replace");
    const html = render(session);
    expect(html).toContain(PALETTE_UNSUPPORTED_MESSAGE);
    expect(html).toContain('role="status"');
    expect(applyPaletteColor(session, "#3d56a0", "left")).toBe("unsupported");
    expect(applyPaletteColor(session, "#3d56a0", "right")).toBe("unsupported");
    expect(item(session, "A").fill).toBe("#FFFFFF");
    expect(past(session)).toHaveLength(0);
  });

  it("shared color marker (case-insensitive); none when mixed", () => {
    const session = createSession();
    session.editorStore.getState().selectItems(["A", "E"], "replace");
    let marked = buttons(render(session)).filter((b) =>
      b.includes("data-fill-marker"),
    );
    expect(marked).toHaveLength(1);
    expect(marked[0]).toContain("اعمال رنگ #fff");

    applyPaletteColor(session, null, "left");
    marked = buttons(render(session)).filter((b) =>
      b.includes("data-fill-marker"),
    );
    expect(marked[0]).toContain("حذف رنگ داخلی");

    session.editorStore.getState().selectItems(["A"], "replace");
    applyPaletteColor(session, "#d4000f", "left");
    session.editorStore.getState().selectItems(["A", "E"], "replace");
    expect(render(session)).not.toContain("data-fill-marker");
  });

  it("macOS Ctrl+click (button 0 + contextmenu) is not also a fill press", () => {
    expect(isContextMenuPress({ ctrlKey: true }, "MacIntel")).toBe(true);
    expect(isContextMenuPress({ ctrlKey: false }, "MacIntel")).toBe(false);
    expect(isContextMenuPress({ ctrlKey: true }, "Win32")).toBe(false);
  });

  it("installed react-aria usePress only starts presses for the left button", async () => {
    const { readFileSync } = await import("node:fs");
    const { createRequire } = await import("node:module");
    const require = createRequire(import.meta.url);
    const entry = require.resolve("react-aria/package.json");
    const source = readFileSync(
      entry.replace(/package\.json$/, "dist/private/interactions/usePress.mjs"),
      "utf8",
    );
    expect(source).toContain("// Only handle left clicks");
    expect(source).toMatch(
      /onPointerDown = \(e\)=>\{\s*\/\/ Only handle left clicks[^\n]*\n\s*if \(e\.button !== 0/,
    );
  });

  it("does not touch the legacy store", () => {
    const snapshot = JSON.stringify(useSketchStore.getState().items);
    const session = createSession();
    session.editorStore.getState().selectItems(["A"], "replace");
    applyPaletteColor(session, "#3d56a0", "left");
    expect(JSON.stringify(useSketchStore.getState().items)).toBe(snapshot);
  });

  it("wiring: left = onPress, right = onContextMenu with preventDefault; workspace passes session", async () => {
    const { readFileSync } = await import("node:fs");
    const { join } = await import("node:path");
    const source = readFileSync(
      join(__dirname, "SketchColorPaletter.tsx"),
      "utf8",
    );
    expect(source).toMatch(
      /onPress=\{\(event\) => \{\s*if \(isContextMenuPress\(event\)\) return;\s*run\(color, "left"\);/,
    );
    expect(source).toContain("onContextMenu={onContextMenu(color)}");
    expect(source).toMatch(
      /event\.preventDefault\(\);[\s\S]*run\(color, "right"\)/,
    );
    expect(source).not.toContain("useSketchStore");
    const workspace = readFileSync(
      join(__dirname, "..", "SketchWorkspace.tsx"),
      "utf8",
    );
    expect(workspace).toContain(
      "<SketchColorPalette session={session} colors={COLORS} />",
    );
  });
});
