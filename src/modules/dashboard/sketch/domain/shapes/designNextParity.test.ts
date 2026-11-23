import { describe, expect, it } from "vitest";

import {
  IDENTITY_MATRIX,
  type Point,
  type PolygonItem,
  type StarItem,
} from "@/modules/dashboard/sketch/domain/documents";

import {
  DESIGNNEXT_START_ANGLE,
  fittedRegularPolygonVertices,
  getPolygonVertices,
  getStarVertices,
  verticesToClosedPath,
} from "@/modules/dashboard/sketch/domain/shapes";

import reference from "./__fixtures__/designnext-polygonPathDFitted.json";

/**
 * Reference values were produced by running DesignNext's ORIGINAL
 * public/js/designnext/tools/designs-shapes.js (unmodified) in Node
 * — see the fixture header for its SHA-256.
 *
 * DesignNext serialises with shapeNum = Math.round(v * 100) / 100.
 * Applying the same rounding to our exact vertices must reproduce the
 * DesignNext `d` string byte-for-byte.
 */
const shapeNum = (v: number): number => Math.round(Number(v) * 100) / 100;

function toDesignNextD(vertices: readonly Point[]): string {
  return verticesToClosedPath(
    vertices.map((p) => ({ x: shapeNum(p.x), y: shapeNum(p.y) })),
  );
}

function parse(d: string): Point[] {
  return Array.from(d.matchAll(/[ML](-?[\d.e+-]+),(-?[\d.e+-]+)/g)).map(
    (m) => ({ x: Number(m[1]), y: Number(m[2]) }),
  );
}

type RefCase = (typeof reference.cases)[number];

function itemFor(c: RefCase): PolygonItem | StarItem {
  const base = {
    id: "ref",
    name: "ref",
    visible: true,
    transform: { ...IDENTITY_MATRIX },
    size: { width: c.width, height: c.height },
    fill: "#000000",
    stroke: null,
  };

  return c.innerRatio
    ? { ...base, type: "star", points: c.count, innerRatio: c.innerRatio }
    : { ...base, type: "polygon", sides: c.count };
}

describe("DesignNext polygonPathDFitted parity", () => {
  it("fixture is present", () => {
    expect(reference.cases.length).toBeGreaterThan(200);
    expect(reference.sourceSha256).toMatch(/^[0-9a-f]{64}$/);
  });

  it("core function reproduces every DesignNext d string byte-for-byte", () => {
    const mismatches: string[] = [];

    for (const c of reference.cases) {
      const d = toDesignNextD(
        fittedRegularPolygonVertices(
          c.width,
          c.height,
          c.count,
          DESIGNNEXT_START_ANGLE,
          c.innerRatio,
        ),
      );
      if (d !== c.d)
        mismatches.push(`${c.kind} ${c.width}x${c.height}: ${d} != ${c.d}`);
    }

    expect(mismatches).toEqual([]);
  });

  it("item-level API reproduces every DesignNext d string byte-for-byte", () => {
    const mismatches: string[] = [];

    for (const c of reference.cases) {
      const item = itemFor(c);
      const v =
        item.type === "star" ? getStarVertices(item) : getPolygonVertices(item);
      const d = toDesignNextD(v);
      if (d !== c.d) mismatches.push(`${c.kind} ${c.width}x${c.height}`);
    }

    expect(mismatches).toEqual([]);
  });

  it("exact vertices are within DesignNext's 0.005 rounding of its output", () => {
    for (const c of reference.cases) {
      const ours = fittedRegularPolygonVertices(
        c.width,
        c.height,
        c.count,
        DESIGNNEXT_START_ANGLE,
        c.innerRatio,
      );
      const theirs = parse(c.d);

      expect(ours).toHaveLength(theirs.length);
      ours.forEach((p, i) => {
        expect(Math.abs(p.x - theirs[i].x)).toBeLessThanOrEqual(0.005 + 1e-9);
        expect(Math.abs(p.y - theirs[i].y)).toBeLessThanOrEqual(0.005 + 1e-9);
      });
    }
  });
});
