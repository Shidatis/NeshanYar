import { readFileSync } from "node:fs";
import { createContext, runInContext } from "node:vm";
export function loadGeometry() {
  const context = createContext({
    self: { navigator: { userAgent: "test" } },
    console,
    setInterval: () => 0,
    clearInterval: () => {},
  });
  const load = (path: string) =>
    runInContext(readFileSync(path, "utf8"), context);
  load("public/lib/paper/paper-full.min.js");
  context.window = context;
  context.document = { createElement: () => [8, 8] };
  for (const name of [
    "geometry",
    "vector-fonts",
    "vector-shaping",
    "vector-path",
    "vector-boolean",
    "vector-stroke",
    "vector-weld",
    "vector-textpath",
    "vector",
  ]) {
    load(
      "src/modules/dashboard/sketch/lib/designnext-export/designs-" +
        name +
        ".js",
    );
  }
  const { paper, DesignVector: vector, DesignGeometry: geometry } = context;
  geometry.ensurePaper();
  return { paper, vector, geometry };
}
