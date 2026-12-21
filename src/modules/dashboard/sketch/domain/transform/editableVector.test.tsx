import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { IDENTITY_MATRIX, SKETCH_SCHEMA_VERSION, type EditableVectorItem } from "../documents";
import { setItemAppearanceOperation, isAppearanceEditable } from "../../operations/set-item-appearance/definition";
import { resetAppearanceOperation } from "../../operations/reset-appearance/definition";
import SketchVectorGraphic from "../../workspace/canvas/render/SketchVectorGraphic";
const item: EditableVectorItem = { id: "v", type: "svg", visible: true, transform: IDENTITY_MATRIX, markup: "<svg/>", viewBox: { x: 0, y: 0, width: 10, height: 10 }, geometryPaths: ["M0 0H10V10H0Z"], fill: "#f00", stroke: null, vectorPaths: [{ d: "M0 0H10V10H0Z", fill: "#0f0" }] };
const context = { document: { id: "d", name: "test", schemaVersion: SKETCH_SCHEMA_VERSION, displayUnit: "mm" as const, page: { width: 100, height: 100 }, customFonts: [], items: [item] }, selectedIds: [item.id] };
describe("editable vector appearance", () => {
 it("recolors glyphs even when the item fill already matches", () => {
 const change = setItemAppearanceOperation.buildChange(context, { ids: [item.id], target: "fill", value: "#f00" });
 expect((change?.update?.[0] as EditableVectorItem).vectorPaths[0].fill).toBe("#f00");
 expect(item.vectorPaths[0].fill).toBe("#0f0");
 });
 it("keeps ordinary SVG read only", () => { expect(isAppearanceEditable({ id: "old", type: "svg", visible: true, transform: IDENTITY_MATRIX, markup: "<svg/>", viewBox: item.viewBox })).toBe(false); });
 it("resets every glyph to the default fill", () => { const reset = resetAppearanceOperation.buildChange(context, {})?.update?.[0] as EditableVectorItem; expect(reset.vectorPaths[0].fill).toBe(reset.fill); });
 it("renders paths and outside masks without stale markup", () => {
 const html = renderToStaticMarkup(<SketchVectorGraphic item={{ ...item, vectorPaths: [{ ...item.vectorPaths[0], fill: null }], stroke: { color: "#000", width: 2, mode: "normal", position: "outside", join: "round", miterLimit: 4 } }} />);
 expect(html).toContain('<mask'); expect(html).toContain('stroke-width="4"'); expect(html).not.toContain('non-scaling-stroke'); expect(html).not.toContain('<image'); // C-4-F stretch: Normal strokes are local (DesignNext model)
 });
});
