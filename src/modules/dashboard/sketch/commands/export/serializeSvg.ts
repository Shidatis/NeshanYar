import type { ExportScene } from "./exportScene";

type SerializerWindow = Window & {
  DesignExportSvg?: {
    serializeScene: (scene: ExportScene) => string;
  };
};

let loading: Promise<void> | null = null;

async function loadSerializer(): Promise<void> {
  const runtime = window as SerializerWindow;

  if (runtime.DesignExportSvg) return;

  if (!loading) {
    loading = import("@/modules/dashboard/sketch/lib/export/designs-export-svg")
      .then(() => {
        if (!runtime.DesignExportSvg) {
          throw new Error("DesignNext serializer is unavailable.");
        }
      })
      .catch((error) => {
        loading = null;
        throw error;
      });
  }

  await loading;
}

export async function serializeSvg(scene: ExportScene): Promise<string> {
  await loadSerializer();

  const runtime = window as SerializerWindow;

  return runtime.DesignExportSvg!.serializeScene(scene);
}
