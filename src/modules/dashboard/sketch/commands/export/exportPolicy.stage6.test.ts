import { loadGeometry } from "../loadTestGeometry";
import { describe, expect, it, vi } from "vitest";

/** Stage 6: live text from imported SVG objects never reaches the final SVG. */
const state = vi.hoisted(() => ({ svg: "", items: [] as unknown[], loads: 0 }));
vi.mock("./designNextRuntime", () => ({
  loadDesignNextExport: vi.fn(async () => { state.loads++; const { paper, vector, geometry } = loadGeometry(); return { paper, DesignVector: vector, DesignGeometry: geometry }; }),
  createDesignNextExporter: vi.fn(() => ({
    buildExportSvg: async () => state.svg,
    getLastExportScene: () => ({}),
    getLastExportReport: () => [],
  })),
}));
vi.mock("./designNextAdapter", () => ({
  exportItems: () => state.items,
  toDesignNextBoxes: () => ({ boxes: [], items: state.items, selectedIds: [] }),
}));

import { prepareDesignNextExport, UnconvertedTextExportError } from "./exportDocumentToSvg";

const doc = { page: { width: 100, height: 100 }, displayUnit: "mm", items: [] } as never;
const imported = (markup: string) => ({ id: "I", type: "svg", markup, viewBox: { x: 0, y: 0, width: 1, height: 1 } });

describe("Stage 6 export policy for imported SVG", () => {
  it("stops before DesignNext when an imported object holds <text>", async () => {
    state.items = [imported('<svg><text x="1">Hi</text></svg>')];
    state.loads = 0;
    await expect(prepareDesignNextExport(doc)).rejects.toBeInstanceOf(UnconvertedTextExportError);
    expect(state.loads).toBe(0);
  });

  it("never returns an SVG that contains live <text>", async () => {
    state.items = [imported("<svg><path d='M0 0h1v1z'/></svg>")];
    state.svg = "<svg><text>x</text></svg>";
    await expect(prepareDesignNextExport(doc)).rejects.toBeInstanceOf(UnconvertedTextExportError);
    state.svg = "<svg><path d='M0 0h1v1z'/></svg>";
    const { svg } = await prepareDesignNextExport(doc);
    expect(svg).toContain('<path class="fil0"');
    expect(svg).toContain(".fil0 {fill:#000000}");
  });
});
