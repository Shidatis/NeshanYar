import { describe, expect, it } from "vitest";

import { IDENTITY_MATRIX, type TextItem } from "../../domain/documents";
import { layoutText } from "../../domain/text/textMetrics";
import { toDesignNextTextBox } from "./designNextTextToCurves";

const inset = { x: 11, y: 7 }; // DesignNext textBoxContentInset (padding 10 / 6 + 1 px border)
const base: TextItem = {
  id: "t",
  type: "text",
  visible: true,
  text: "سلام\nدنیا",
  mode: "artistic",
  fontFamily: "Vazir",
  fontSize: 30,
  letterSpacing: 2,
  fill: "#123456",
  charFills: ["#ff0000", null, null, null, null, null, null, null, null],
  stroke: { color: "#00ff00", width: 2, join: "miter", miterLimit: 4, position: "outside", mode: "normal" },
  transform: { ...IDENTITY_MATRIX, a: 2, e: 40 },
};

describe("Stage 2: Sketch text -> DesignNext text box (adapter mapping only)", () => {
  it("maps artistic text to a DesignNext natural frame of content + 2 x inset, shifted back by the inset", () => {
    const layout = layoutText(base);
    const { box, offset } = toDesignNextTextBox(base, inset);
    expect(box).toMatchObject({
      kind: "text",
      text: base.text,
      x: 0,
      y: 0,
      textMode: "artistic",
      textScaleX: 1,
      textScaleY: 1,
      rotation: 0,
      fontFamily: "Vazir",
      fontSize: 30,
      letterSpacing: 2,
      fill: "#123456",
      stroke: "#00ff00",
      strokeWidth: 2,
    });
    expect(box.textBaseWidth).toBeCloseTo(layout.width + 22, 9);
    expect(box.textBaseHeight).toBeCloseTo(layout.height + 14, 9);
    expect(offset).toEqual({ x: -11, y: -7 });
    expect(box.charFills).toEqual(base.charFills);
    expect(box.charFills).not.toBe(base.charFills);
  });

  it("maps a paragraph frame 1:1 (Sketch already applies the inset) and keeps the transform out of the box", () => {
    const item: TextItem = { ...base, mode: "paragraph", frame: { width: 200, height: 90 }, fill: null, charFills: null };
    const { box, offset } = toDesignNextTextBox(item, inset);
    expect(box).toMatchObject({ textMode: "paragraph", width: 200, height: 90, textBaseWidth: 200, textBaseHeight: 90, fill: "none", charFills: null });
    expect(offset).toEqual({ x: 0, y: 0 });
  });
});
