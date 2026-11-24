import type { SketchDocument } from "../../domain/documents";
import type { DesignNextScene } from "./designNextRuntime";
import { prepareDesignNextExport } from "./exportDocumentToSvg";
export type ExportScene = DesignNextScene;
export type ExportScenePath = DesignNextScene["objects"][number];

/** Compatibility entry point; the scene is now produced by the original DesignNext exporter. */
export async function buildExportScene(document: SketchDocument, selectedIds: readonly string[] = []): Promise<ExportScene> {
  return (await prepareDesignNextExport(document, selectedIds)).scene;
}
