import { normalizePathPaint } from "./normalizePathPaint";

type Location = { x: number; y: number };
export type ExportIssue = { index: number; d: string; point: Location };

export class NestingPathError extends Error {
  constructor(readonly issues: ExportIssue[], index: number) {
    super(`مسیر شماره ${index} برای نستینگ قابل تأیید نیست. خودتقاطع یا اتصال شاخه‌ها را بررسی کنید.`);
  }
}

type Point = { x: number; y: number; getDistance(p: Point): number };
type Path = {
  closed: boolean;
  area: number;
  firstSegment: { point: Point };
  lastSegment: { point: Point };
  segments: { point: Point }[];
  clone(options?: { insert: boolean }): Path;
  resolveCrossings(): Path | { children: Path[]; remove(): void };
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
      area: number;
      getIntersections(): { point: Point }[];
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
function closureHit(path: Path): Location | undefined {
  const a = path.firstSegment.point,
    b = path.lastSegment.point;
  const length = a.getDistance(b);
  if (length < 1e-7) return;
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
        return point;
      if (side * lastSide < 0) {
        const hit =
          lastAlong + ((along - lastAlong) * lastSide) / (lastSide - side);
        if (hit > 1e-7 && hit < length - 1e-7)
          return { x: a.x + hit * dx, y: a.y + hit * dy };
      }
      lastSide = side;
      lastAlong = along;
    }
  } finally {
    copy.remove();
  }
}

// Export coordinates are 1000 units per centimetre. Keep small slivers visible.
function areaCm2(area: number) {
  return Number((Math.abs(area) / 1_000_000).toPrecision(9));
}

function logSplitAreas(paths: Path[]) {
  const areas: number[] = [];
  for (const path of paths) {
    const copy = path.clone({ insert: false });
    let resolved: ReturnType<Path["resolveCrossings"]> | undefined;
    try {
      copy.closed = true;
      if (!copy.getIntersections().length) continue;
      resolved = copy.resolveCrossings();
      const parts = "children" in resolved ? resolved.children : [resolved];
      for (const part of parts) {
        if (part.closed && Number.isFinite(part.area) && part.area !== 0)
          areas.push(areaCm2(part.area));
      }
    } catch {
      // An optional measurement must never prevent an export or its warning.
    } finally {
      if (resolved && resolved !== copy) resolved.remove();
      copy.remove();
    }
  }
  if (areas.length) console.table(areas.map((area, i) => ({
    "قطعه": i + 1,
    "مساحت (cm²)": area,
  })));
}

function touches(a: Path, b: Path) {
  if (a.closed) return;
  return [a.firstSegment.point, a.lastSegment.point].find((point) => {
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
  const issues: ExportIssue[] = [];
  let index = 0,
    changed = false;
  try {
    const result = svg.replace(/<path\b[^>]*>/g, (tag) => {
      index++;
      const attr = (name: string) =>
        new RegExp("\\s" + name + "=([\"'])(.*?)\\1").exec(tag)?.[2];
      const d = attr("d");
      if (!d) return tag;
      const points: Location[] = [];
      const fail = () => {
        if (!points.length) throw new NestingPathError([], index);
        for (const { x, y } of points) issues.push({ index, d, point: { x, y } });
        return tag;
      };
      const names = attr("class")?.split(/\s+/) ?? [];
      const paint = names.map((n) => rules.get(n)).join(";");
      const noFill = /(?:^|;)fill:none(?:;|$)/.test(paint);
      const shape = new paper.CompoundPath(d);
      try {
        const paths = shape.children;
        if (!paths.length || paths.some((c) => !c.segments.length))
          return fail();
        if (!noFill) for (const c of paths) c.closed = true;
        for (const hit of shape.getIntersections()) points.push(hit.point);
        if (!points.length) {
          for (const c of paths) {
            if (c.closed) continue;
            const closure = closureHit(c);
            if (closure) points.push(closure);
            for (const other of paths) {
              if (other === c) continue;
              const touch = touches(c, other);
              if (touch) points.push(touch);
            }
          }
        }
        if (!points.length) return tag;
        logSplitAreas(paths);
        if (!noFill || paths.every((c) => c.closed)) return fail();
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
        return fail();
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
      if (!outline?.d) return fail();
      const check = new paper.CompoundPath(outline.d);
      try {
        if (
          !check.children.length ||
          check.children.some((c) => !c.closed || !Math.abs(c.area)) ||
          check.getIntersections().length
        )
          return fail();
        console.info("مساحت حاشیهٔ اصلاح‌شده (cm²)", areaCm2(check.area));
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
    if (issues.length) throw new NestingPathError(issues, issues[0].index);
    return changed ? normalizePathPaint(result) : result;
  } finally {
    project.remove();
    previous.activate();
  }
}
