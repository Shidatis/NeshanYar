import { describe, expect, it } from "vitest";

import type { Matrix2D } from "@/modules/dashboard/sketch/domain/documents";

import {
  multiplyMatrices,
  rotationMatrix,
  scaleMatrix,
  transformPoint,
  translationMatrix,
} from "@/modules/dashboard/sketch/domain/transform/matrix";

import { clientPointToDocument } from "@/modules/dashboard/sketch/workspace/canvas/pointerCoordinates";

function mockSvg(matrix: Matrix2D | null): SVGSVGElement {
  return {
    getScreenCTM: () => matrix,
  } as unknown as SVGSVGElement;
}

describe("clientPointToDocument", () => {
  it("handles identity transform", () => {
    const svg = mockSvg({
      a: 1,
      b: 0,
      c: 0,
      d: 1,
      e: 0,
      f: 0,
    });

    expect(
      clientPointToDocument(svg, {
        x: 120,
        y: 80,
      }),
    ).toEqual({
      x: 120,
      y: 80,
    });
  });

  it("handles SVG position on screen", () => {
    const svg = mockSvg(translationMatrix(200, 100));

    expect(
      clientPointToDocument(svg, {
        x: 250,
        y: 130,
      }),
    ).toEqual({
      x: 50,
      y: 30,
    });
  });

  it("handles scaled SVG viewport", () => {
    const matrix = multiplyMatrices(
      translationMatrix(100, 50),
      scaleMatrix(0.5, 0.5),
    );

    const svg = mockSvg(matrix);

    const point = clientPointToDocument(svg, { x: 300, y: 200 });

    expect(point?.x).toBeCloseTo(400);
    expect(point?.y).toBeCloseTo(300);
  });

  it("handles non-uniform scaling", () => {
    const svg = mockSvg(
      multiplyMatrices(translationMatrix(100, 200), scaleMatrix(2, 0.5)),
    );

    const point = clientPointToDocument(svg, { x: 300, y: 250 });

    expect(point?.x).toBeCloseTo(100);
    expect(point?.y).toBeCloseTo(100);
  });

  it("handles combined translation and rotation", () => {
    const matrix = multiplyMatrices(
      translationMatrix(200, 150),
      rotationMatrix(30),
    );

    const documentPoint = {
      x: 75,
      y: 40,
    };

    const clientPoint = transformPoint(matrix, documentPoint);

    const result = clientPointToDocument(mockSvg(matrix), clientPoint);

    expect(result?.x).toBeCloseTo(75);
    expect(result?.y).toBeCloseTo(40);
  });

  it("returns null when screen CTM is missing", () => {
    expect(clientPointToDocument(mockSvg(null), { x: 100, y: 100 })).toBeNull();
  });

  it("rejects invalid coordinates", () => {
    const svg = mockSvg(translationMatrix(0, 0));

    expect(
      clientPointToDocument(svg, {
        x: Number.NaN,
        y: 10,
      }),
    ).toBeNull();
  });

  it("rejects non-invertible matrices", () => {
    const svg = mockSvg({
      a: 1,
      b: 0,
      c: 0,
      d: 0,
      e: 0,
      f: 0,
    });

    expect(
      clientPointToDocument(svg, {
        x: 50,
        y: 50,
      }),
    ).toBeNull();
  });
});

import { resolvePasteTarget } from "./pointerCoordinates";

describe("resolvePasteTarget", () => {
  const svg = {
    getBoundingClientRect: () => ({ left: 100, top: 50, right: 500, bottom: 250, width: 400, height: 200 }),
    getScreenCTM: () => ({ a: 2, b: 0, c: 0, d: 2, e: 120, f: 70 }),
    ownerDocument: { elementFromPoint: () => ({}) },
    contains: () => true,
  } as unknown as SVGSVGElement;
  it("converts pointer using current zoom and pan", () => {
    expect(resolvePasteTarget(svg, { x: 220, y: 110 })).toEqual({ x: 50, y: 20 });
  });
  it("uses viewport center for outside or missing pointer", () => {
    expect(resolvePasteTarget(svg, { x: 700, y: 0 })).toEqual({ x: 90, y: 40 });
    expect(resolvePasteTarget(svg, null)).toEqual({ x: 90, y: 40 });
  });
});
