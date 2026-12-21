import { loadDesignNextExport } from "../../commands/export/designNextRuntime";

type OutlineResult = {
  d: string;
  method: string;
  mismatch: number | null;
};

type DesignVectorApi = {
  outlinePathForPosition(
    d: string,
    width: number,
    fillRule: "nonzero" | "evenodd",
    strokeStyle: {
      lineJoin: "miter" | "round" | "bevel";
      lineCap: "butt" | "round" | "square";
      miterLimit: number;
    },
    position: "inside" | "outside" | "center",
    options?: {
      includeInterior?: boolean;
    },
  ): OutlineResult | null;
};

type GeometryWindow = Window & {
  DesignVector?: DesignVectorApi;
};

async function createGeometryRuntime() {
  await loadDesignNextExport();
  const runtime = window as GeometryWindow;

  if (
    !runtime.DesignVector ||
    typeof runtime.DesignVector.outlinePathForPosition !== "function"
  ) {
    throw new Error("DesignVector geometry engine unavailable.");
  }

  return runtime.DesignVector;
}

let runtimePromise: Promise<DesignVectorApi> | null = null;

export function loadGeometryRuntime() {
  if (!runtimePromise) {
    runtimePromise = createGeometryRuntime().catch((error) => {
      runtimePromise = null;
      throw error;
    });
  }

  return runtimePromise;
}
