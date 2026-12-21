import { describe, expect, it } from "vitest";

import { getResizeHandlePoints } from "./resizeHandleGeometry";

describe("Resize Handle Geometry", () => {
  const bounds = {
    x: 100,
    y: 200,
    width: 300,
    height: 150,
  };

  it("returns exactly eight handles", () => {
    expect(getResizeHandlePoints(bounds)).toHaveLength(8);
  });

  it("positions four corner handles correctly", () => {
    const handles = getResizeHandlePoints(bounds);

    expect(handles.filter((h) => h.id === "top-left")).toEqual([
      { id: "top-left", x: 100, y: 200 },
    ]);

    expect(handles.find((h) => h.id === "bottom-right")).toEqual({
      id: "bottom-right",
      x: 400,
      y: 350,
    });
  });

  it("positions the top handle at horizontal center", () => {
    expect(getResizeHandlePoints(bounds).find((h) => h.id === "top")).toEqual({
      id: "top",
      x: 250,
      y: 200,
    });
  });

  it("positions the bottom handle at horizontal center", () => {
    expect(
      getResizeHandlePoints(bounds).find((h) => h.id === "bottom"),
    ).toEqual({
      id: "bottom",
      x: 250,
      y: 350,
    });
  });

  it("positions side handles at vertical center", () => {
    const handles = getResizeHandlePoints(bounds);

    expect(handles.find((h) => h.id === "left")).toEqual({
      id: "left",
      x: 100,
      y: 275,
    });

    expect(handles.find((h) => h.id === "right")).toEqual({
      id: "right",
      x: 400,
      y: 275,
    });
  });

  it("returns unique handle identifiers", () => {
    const handles = getResizeHandlePoints(bounds);

    const ids = handles.map((h) => h.id);

    expect(new Set(ids).size).toBe(8);
  });

  it("rejects invalid or zero-size bounds", () => {
    expect(
      getResizeHandlePoints({
        ...bounds,
        width: 0,
      }),
    ).toEqual([]);

    expect(
      getResizeHandlePoints({
        ...bounds,
        height: -10,
      }),
    ).toEqual([]);

    expect(
      getResizeHandlePoints({
        ...bounds,
        x: NaN,
      }),
    ).toEqual([]);
  });

  it("does not mutate the input bounds", () => {
    const original = { ...bounds };

    getResizeHandlePoints(bounds);

    expect(bounds).toEqual(original);
  });
});
