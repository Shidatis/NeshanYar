import { normalizePathPaint } from "./normalizePathPaint";

type Point = { x: number; y: number; getDistance(p: Point): number };
type Path = {
  closed: boolean;
  area: number;
  firstSegment: { point: Point };
  lastSegment: { point: Point };
  segments: { point: Point }[];
  clone(): Path;
  flatten(tolerance: number): void;
  getNearestPoint(p: Point): Point | null;
  getIntersections(other?: Path): unknown[];
  remove(): void;
};
type Project = { activate(): void; remove(): void };
export type NestingRuntime = {
  paper: {
    project: Project;
    Project: new (size: number[]) => Project;
    CompoundPath: new (data: string) => {
      children: Path[];
      getIntersections(): unknown[];
      remove(): void;
    };
  };
  DesignGeometry: { ensurePaper(): void };
  DesignVector: {
    outlinePathFromStroke(
      d: string,
      width: number,
      rule: string,
      style: {
        lineCap: string;
        lineJoin: string;
        miterLimit: number;
      },
    ): { d: string } | null;
  };
};

// Closing a wave can hit a shared Bezier endpoint that Paper ignores.
// Check the finite closing segment against a flattened copy as well.
function crossesClosure(path: Path) {
  const a = path.firstSegment.point,
    b = path.lastSegment.point;
  const length = a.getDistance(b);
  if (length < 1e-7) return false;
  const dx = (b.x - a.x) / length,
    dy = (b.y - a.y) / length;
  const copy = path.clone();
  try {
    copy.flatten(0.1);
    let lastSide = 0,
      lastAlong = 0;
    for (const { point } of copy.segments) {
      const x = point.x - a.x,
        y = point.y - a.y;
      const side = x * dy - y * dx,
        along = x * dx + y * dy;
      if (Math.abs(side) < 1e-7 && along > 1e-7 && along < length - 1e-7)
        return true;
      if (side * lastSide < 0) {
        const hit =
          lastAlong + ((along - lastAlong) * lastSide) / (lastSide - side);
        if (hit > 1e-7 && hit < length - 1e-7) return true;
      }
      lastSide = side;
      lastAlong = along;
    }
    return false;
  } finally {
    copy.remove();
  }
}

function touches(a: Path, b: Path) {
  if (a.closed) return false;
  return [a.firstSegment.point, a.lastSegment.point].some((point) => {
    const near = b.getNearestPoint(point);
    return near && point.getDistance(near) < 1e-6;
  });
}

// Work only on exported coordinates. The legacy outline routine clears its
// Paper project, so use a temporary project and restore the editor's one.
export function prepareNestingPaths(svg: string, runtime: NestingRuntime) {
  if (!svg.includes("<path")) return svg;
  const rules = new Map<string, string>();
  for (const m of svg.matchAll(/\.(fil\d+|str\d+)\s*\{([^{}]*)\}/g))
    rules.set(m[1], m[2]);
  runtime.DesignGeometry.ensurePaper();
  const paper = runtime.paper,
    previous = paper.project;
  const project = new paper.Project([8, 8]);
  let index = 0,
    changed = false;
  try {
    const result = svg.replace(/<path\b[^>]*>/g, (tag) => {
      index++;
      const attr = (name: string) =>
        new RegExp("\\s" + name + "=([\"'])(.*?)\\1").exec(tag)?.[2];
      const d = attr("d");
      if (!d) return tag;
      const fail = () =>
        new Error(
          `مسیر شماره ${index} برای نستینگ قابل تأیید نیست. خودتقاطع یا اتصال شاخه‌ها را بررسی کنید.`,
        );
      const names = attr("class")?.split(/\s+/) ?? [];
      const paint = names.map((n) => rules.get(n)).join(";");
      const noFill = /(?:^|;)fill:none(?:;|$)/.test(paint);
      const shape = new paper.CompoundPath(d);
      try {
        const paths = shape.children;
        if (!paths.length || paths.some((c) => !c.segments.length))
          throw fail();
        if (!noFill) for (const c of paths) c.closed = true;
        const invalid =
          shape.getIntersections().length > 0 ||
          paths.some(
            (c, i) =>
              !c.closed &&
              (crossesClosure(c) ||
                paths.some((other, j) => i !== j && touches(c, other))),
          );
        if (!invalid) return tag;
        if (!noFill || paths.every((c) => c.closed)) throw fail();
      } finally {
        shape.remove();
      }

      const color = /(?:^|;)stroke:([^;]+)/.exec(paint)?.[1];
      const width = Number(/(?:^|;)stroke-width:([^;]+)/.exec(paint)?.[1]);
      if (
        !color ||
        color === "none" ||
        !(width > 0) ||
        /stroke-dash|url\(/.test(tag + paint)
      )
        throw fail();
      const outline = runtime.DesignVector.outlinePathFromStroke(
        d,
        width,
        "nonzero",
        {
          lineCap: attr("stroke-linecap") ?? "butt",
          lineJoin: attr("stroke-linejoin") ?? "miter",
          miterLimit: Number(attr("stroke-miterlimit") ?? 4),
        },
      );
      if (!outline?.d) throw fail();
      const check = new paper.CompoundPath(outline.d);
      try {
        if (
          !check.children.length ||
          check.children.some((c) => !c.closed || !Math.abs(c.area)) ||
          check.getIntersections().length
        )
          throw fail();
      } finally {
        check.remove();
      }
      changed = true;
      const style = (attr("style") ?? "")
        .split(";")
        .filter((v) => v && !/^fill-opacity:/.test(v))
        .map((v) => v.replace(/^stroke-opacity:/, "fill-opacity:"))
        .join(";");
      return tag
        .replace(
          /\s+(?:class|stroke-linecap|stroke-linejoin|stroke-miterlimit|style|fill-rule|d)=(["'])(.*?)\1/g,
          "",
        )
        .replace(
          "<path",
          () =>
            `<path fill="${color}" fill-rule="nonzero"${style ? ' style="' + style + '"' : ""} d="${outline.d}"`,
        );
    });
    return changed ? normalizePathPaint(result) : result;
  } finally {
    project.remove();
    previous.activate();
  }
}
