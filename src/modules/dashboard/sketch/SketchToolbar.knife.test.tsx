import type { ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it, vi } from "vitest";
import { createSketchSession } from "./application/editor/SketchSession";
import { SKETCH_SCHEMA_VERSION } from "./domain/documents";
import SketchToolbar from "./SketchToolbar";

const controls = vi.hoisted(() => new Map<string, () => void>());
vi.mock("st/components/Tab/Tab", () => ({
  Tabs: ({ children }: { children: ReactNode }) => children,
  TabList: ({ children }: { children: ReactNode }) => children,
  Tab: ({ id, onPress }: { id: string; onPress?: () => void }) => {
    if (onPress) controls.set(id, onPress);
    return null;
  },
}));

it("forwards the desktop knife button press to the editor", () => {
  const session = createSketchSession({
    id: "toolbar",
    schemaVersion: SKETCH_SCHEMA_VERSION,
    name: "Toolbar",
    page: { width: 800, height: 600 },
    displayUnit: "mm",
    customFonts: [],
    items: [],
  });
  const editor = session.editorStore;
  const noop = () => {};
  renderToStaticMarkup(
    <SketchToolbar
      session={session}
      multiSelect={false}
      onToggleMultiSelect={noop}
      onArrange={noop}
      onGroup={noop}
      canUndo={false}
      canRedo={false}
      handleUndo={noop}
      handleRedo={noop}
      onToolChange={(id) => editor.getState().setActiveTool(id)}
      pageOrientation="landscape"
      onPageOrientationChange={noop}
      displayUnit="mm"
      onUnitChange={noop}
      measureActive={false}
      onToggleMeasure={noop}
    />,
  );
  controls.get("knife")?.();
  expect(editor.getState().activeToolId).toBe("knife");
  controls.get("select")?.();
  expect(editor.getState().activeToolId).toBe("select");
});
