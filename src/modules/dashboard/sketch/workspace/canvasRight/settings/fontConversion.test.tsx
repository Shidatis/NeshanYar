import { renderToStaticMarkup } from "react-dom/server";
import { expect, it, vi } from "vitest";
import { createSketchSession } from "../../../application/editor/SketchSession";
import { SKETCH_SCHEMA_VERSION } from "../../../domain/documents";
import { textDefinition } from "../../../items/text/definition";
import SketchSettings from "./SketchSettings";

const coverage = vi.hoisted(() => vi.fn());
vi.mock("../../canvas/render/useFontCoverage", () => ({ useFontCoverage: coverage }));

it.each([
  ["loading", [], true],
  ["error", [], true],
  ["ready", ["y"], true],
  ["ready", [], false],
] as const)("checks conversion availability for %s / %j", (status, missing, disabled) => {
  coverage.mockReturnValue({ status, missing });
  const item = { ...textDefinition.create({ id: "T", center: { x: 0, y: 0 } }), text: "y" };
  const session = createSketchSession({
    id: "test", name: "test", schemaVersion: SKETCH_SCHEMA_VERSION,
    page: { width: 800, height: 600 }, displayUnit: "mm", customFonts: [], items: [item],
  });
  session.editorStore.getState().selectItems(["T"], "replace");
  const html = renderToStaticMarkup(<SketchSettings session={session} />);
  const button = html.match(/<button\b[^>]*>[\s\S]*?<\/button>/g)?.find(b => b.includes("تبدیل به منحنی"));
  expect(button).toBeDefined();
  expect(/\sdisabled[=> ]|aria-disabled="true"/.test(button!)).toBe(disabled);
});
