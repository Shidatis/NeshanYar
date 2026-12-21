import { describe, expect, it, vi } from "vitest";

import { splitVectorPaths } from "./splitVectorPaths";

const { splitCompoundPath } = vi.hoisted(() => ({
  splitCompoundPath: vi.fn(),
}));

vi.mock("../export/designNextRuntime", () => ({
  loadDesignNextExport: async () => ({
    DesignVector: {
      splitCompoundPath,
    },
  }),
}));

describe("splitVectorPaths", () => {
  it("preserves a single logical component", async () => {
    const d = "M0 0H100V100H0Z";

    splitCompoundPath.mockReturnValueOnce([
      {
        d,
        fillRule: "nonzero",
      },
    ]);

    const result = await splitVectorPaths([
      {
        d,
        fill: "#FF0000",
        role: "body",
      },
    ]);

    expect(result).toEqual([
      {
        d,
        fill: "#FF0000",
        fillRule: "nonzero",
        role: "body",
      },
    ]);
  });

  it("preserves fill, fillRule and role when splitting", async () => {
    splitCompoundPath.mockReturnValueOnce([
      {
        d: "M0 0H10V10H0Z",
        fillRule: "nonzero",
      },
      {
        d: "M20 0H30V10H20Z",
        fillRule: "evenodd",
      },
    ]);

    const result = await splitVectorPaths([
      {
        d: "M0 0H10V10H0Z M20 0H30V10H20Z",
        fill: "#FF0000",
        role: "dot",
      },
    ]);

    expect(result).toEqual([
      {
        d: "M0 0H10V10H0Z",
        fill: "#FF0000",
        fillRule: "nonzero",
        role: "dot",
      },
      {
        d: "M20 0H30V10H20Z",
        fill: "#FF0000",
        fillRule: "evenodd",
        role: "dot",
      },
    ]);
  });
});
