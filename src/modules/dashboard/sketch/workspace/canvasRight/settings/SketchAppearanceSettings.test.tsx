import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

import { createSketchSession } from "@/modules/dashboard/sketch/application/editor/SketchSession";
import {
  SKETCH_SCHEMA_VERSION,
  type SketchItem,
} from "@/modules/dashboard/sketch/domain/documents";
import { rectangleDefinition } from "@/modules/dashboard/sketch/items/rectangle/definition";
import { starDefinition } from "@/modules/dashboard/sketch/items/star/definition";
import SketchCanvas from "@/modules/dashboard/sketch/workspace/canvas/render/SketchCanvas";

import { STROKE_SIZES } from "@/constants/constants";
import type { DisplayUnit } from "@/modules/dashboard/sketch/domain/documents/primitives";

import { applyAppearance } from "@/modules/dashboard/sketch/workspace/canvasRight/appearanceModel";
import SketchSettings from "./SketchSettings";
import { applyPaletteColor } from "../SketchColorPaletter";
import { formatStrokeWidth } from "../../../domain/documents/strokeWidthUnits";
import {
  colorToOption,
  optionToColor,
  optionToStrokeWidth,
  strokeWidthOption,
} from "./SketchAppearanceSettings";

// NOTE: no DOM test environment in this project. These tests render
// the real Settings via SSR and call the same production handlers the
// controls use (applyAppearance + option mapping); they do not
// simulate clicks.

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

function createSession(displayUnit: DisplayUnit = "mm") {
  return createSketchSession({
    id: "appearance-settings",
    schemaVersion: SKETCH_SCHEMA_VERSION,
    name: "Appearance",
    page: { width: 800, height: 600 },
    displayUnit,
    customFonts: [],
    items: [
      {
        ...rectangleDefinition.create({ id: "A", center: { x: 100, y: 100 } }),
        fill: "#D4000F",
      },
      starDefinition.create({ id: "S", center: { x: 300, y: 100 } }),
      textItem,
    ],
  });
}

type Session = ReturnType<typeof createSession>;

const render = (session: Session) =>
  renderToStaticMarkup(<SketchSettings session={session} />);
const item = (session: Session, id: string) =>
  session.documentStore
    .getState()
    .getDocument()
    .items.find((i) => i.id === id)! as Extract<
    SketchItem,
    { type: "rectangle" }
  >;
const history = (session: Session) => session.documentStore.getState().history;

/** Combobox field with this label: present? disabled? */
function field(html: string, label: string) {
  const index = html.indexOf(`>${label}</label>`);
  if (index < 0) return null;
  const open = html.lastIndexOf('class="field-frame ', index);
  const cls = html.slice(open, html.indexOf('"', open + 7));
  return { disabled: cls.includes("opacity-55!") };
}

describe("Settings appearance: fill (A)", () => {
  it("the fill palette edits both shapes and text", () => {
    const session = createSession();
    session.editorStore.getState().selectItems(["A"], "replace");
    expect(applyPaletteColor(session, "#112233", "left")).toBe("applied");
    expect(item(session, "A").fill).toBe("#112233");

    session.editorStore.getState().selectItems(["T"], "replace");
    expect(applyPaletteColor(session, "#445566", "left")).toBe("applied");
    expect(item(session, "T").fill).toBe("#445566");
  });

  it("option mapping: 'no color' and clear map to null; null maps to the no-color option", () => {
    expect(optionToColor(null)).toBeNull();
    expect(optionToColor(colorToOption(null))).toBeNull();
    expect(colorToOption(null).label).toBe("بدون رنگ");
    expect(optionToColor(colorToOption("#3d56a0"))).toBe("#3d56a0");
    expect(colorToOption("#FFF").id).toBe("#fff");
  });

  it("changing fill goes to the document, Settings and Canvas; one history; selection kept", () => {
    const session = createSession();
    session.editorStore.getState().selectItems(["A"], "replace");

    expect(
      applyAppearance(session, ["A"], {
        target: "fill",
        value: optionToColor(colorToOption("#3d56a0")),
      }),
    ).toBe("applied");
    expect(item(session, "A").fill).toBe("#3d56a0");
    expect(history(session).past).toHaveLength(1);
    expect(session.editorStore.getState().selectedIds).toEqual(["A"]);
    expect(render(session)).toContain("رنگ و ظاهر");
    expect(
      renderToStaticMarkup(
        <SketchCanvas
          document={session.documentStore.getState().getDocument()}
        />,
      ),
    ).toContain('fill="#3d56a0"');
  });

  it("'no color' removes fill (null) and renders without crash", () => {
    const session = createSession();
    session.editorStore.getState().selectItems(["A"], "replace");
    applyAppearance(session, ["A"], {
      target: "fill",
      value: optionToColor(null),
    });
    expect(item(session, "A").fill).toBeNull();
    expect(() => render(session)).not.toThrow();
    expect(applyPaletteColor(session, "#112233", "left")).toBe("applied");
  });

  it("same fill on text and shapes adds no history", () => {
    const session = createSession();
    expect(
      applyAppearance(session, ["A"], { target: "fill", value: "#d4000f" }),
    ).toBe("noop");
    expect(
      applyAppearance(session, ["T"], { target: "fill", value: "#000" }),
    ).toBe("noop");
    expect(
      applyAppearance(session, [], { target: "fill", value: "#fff" }),
    ).toBe("empty");
    expect(history(session).past).toHaveLength(0);
  });
});

describe("Settings appearance: stroke (B)", () => {
  it("stroke controls are enabled for a shape with a stroke", () => {
    const session = createSession();
    session.editorStore.getState().selectItems(["A"], "replace");
    const html = render(session);
    expect(field(html, "رنگ حاشیه")).toEqual({ disabled: false });
    expect(field(html, "ضخامت حاشیه (mm)")).toEqual({ disabled: false });
    expect(field(html, "گوشه حاشیه")).toEqual({ disabled: false });
    expect(field(html, "موقعیت حاشیه")).toEqual({ disabled: false });
    const index = html.indexOf("تبدیل حاشیه به شکل");
    const open = html.lastIndexOf("<button", index);
    expect(index).toBeGreaterThan(0);
    expect(html.slice(open, html.indexOf(">", open))).not.toMatch(/disabled=""/);
    // The width field and the default stroke both use numeric widths.
    expect(item(session, "A").stroke?.mode).toBe("normal");
  });

  it("text keeps stroke controls disabled", () => {
    const session = createSession();
    session.editorStore.getState().selectItems(["T"], "replace");
    const html = render(session);
    expect(field(html, "ضخامت حاشیه (mm)")).toEqual({ disabled: true });
  });

  it("displays the document unit while keeping presets in internal pixels", () => {
    for (const unit of ["mm", "cm", "inch"] as const) {
      const session = createSession(unit);
      session.editorStore.getState().selectItems(["A"], "replace");
      const before = item(session, "A").stroke!;
      const html = render(session);
      expect(html).toContain(`ضخامت حاشیه (${unit})`);
      expect(html).toContain(`value="${formatStrokeWidth(before.width, unit)}"`);

      const width = optionToStrokeWidth({ id: 2, label: "2" })!;
      expect(
        applyAppearance(session, ["A"], {
          target: "stroke-width",
          value: width,
        }),
      ).toBe("applied");
      const after = item(session, "A").stroke!;
      expect(after.width).toBe(2);
      expect(after.mode).toBe("normal");
      expect({ ...after, width: 0, mode: "x" }).toEqual({
        ...before,
        width: 0,
        mode: "x",
      });
      // Round-trip: the stored px value shows the same preset again.
      expect(strokeWidthOption(after)).toEqual({ id: 2, label: "2" });
      expect(
        renderToStaticMarkup(
          <SketchCanvas
            document={session.documentStore.getState().getDocument()}
          />,
        ),
      ).toContain('stroke-width="4"');
      expect(history(session).past).toHaveLength(1);
      expect(session.editorStore.getState().selectedIds).toEqual(["A"]);
    }
  });

  it("every STROKE_SIZES preset round-trips exactly; clear / invalid is ignored", () => {
    for (const size of STROKE_SIZES) {
      const width = optionToStrokeWidth({ id: size, label: String(size) });
      expect(width).toBe(size);
      expect(
        strokeWidthOption({
          ...item(createSession(), "A").stroke!,
          mode: "normal",
          width: width!,
        })?.id,
      ).toBe(size);
    }
    expect(optionToStrokeWidth(null)).toBeNull();
    expect(
      optionToStrokeWidth({ id: "hairline", label: "خط مویی" }),
    ).toBeNull();
    expect(optionToStrokeWidth({ id: 0, label: "0" })).toBeNull();
    // A non-preset px width is shown as its own px value.
    expect(
      strokeWidthOption({
        ...item(createSession(), "A").stroke!,
        mode: "normal",
        width: 2.5,
      })?.label,
    ).toBe("2.5");
  });

  it("stroke color null removes stroke; then width is disabled and color recreates it", () => {
    const session = createSession();
    session.editorStore.getState().selectItems(["A"], "replace");
    applyAppearance(session, ["A"], {
      target: "stroke-color",
      value: optionToColor(null),
    });
    expect(item(session, "A").stroke).toBeNull();
    const html = render(session);
    expect(field(html, "ضخامت حاشیه (mm)")).toEqual({ disabled: true });
    expect(field(html, "رنگ حاشیه")).toEqual({ disabled: false });

    applyAppearance(session, ["A"], {
      target: "stroke-color",
      value: "#3d56a0",
    });
    expect(item(session, "A").stroke?.color).toBe("#3d56a0");
    session.documentStore.getState().undo();
    expect(item(session, "A").stroke).toBeNull();
  });

  it("join change applies; undo restores", () => {
    const session = createSession();
    applyAppearance(session, ["S"], { target: "stroke-join", value: "round" });
    expect(item(session, "S").stroke?.join).toBe("round");
    session.documentStore.getState().undo();
    expect(item(session, "S").stroke?.join).toBe("miter");
  });
});
