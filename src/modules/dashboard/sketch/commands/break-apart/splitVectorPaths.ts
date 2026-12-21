import type { VectorPath } from "../../domain/documents";

import { loadDesignNextExport } from "../export/designNextRuntime";

type SplitPathResult = {
  d: string;
  fillRule: "nonzero" | "evenodd";
};

type SplitCompoundPath = (
  d: string,
  fillRule: "nonzero" | "evenodd",
) => SplitPathResult[];

export async function splitVectorPaths(
  paths: readonly VectorPath[],
): Promise<VectorPath[]> {
  const runtime = await loadDesignNextExport();

  const splitCompoundPath = runtime.DesignVector.splitCompoundPath as
    SplitCompoundPath | undefined;

  if (typeof splitCompoundPath !== "function") {
    throw new Error("موتور جداسازی اجزای DesignNext در دسترس نیست.");
  }

  const result: VectorPath[] = [];

  for (const path of paths) {
    const rule = path.fillRule ?? "nonzero";

    const parts = splitCompoundPath(path.d, rule);

    // همان رفتار explodeShapeElements در DesignNext
    if (!parts || parts.length <= 1) {
      result.push({
        ...path,
        fillRule: rule,
      });

      continue;
    }

    for (const part of parts) {
      if (!part || !part.d) continue;

      result.push({
        d: part.d,

        fill: path.fill,

        fillRule: part.fillRule || rule,

        role: path.role,
      });
    }
  }

  return result;
}
