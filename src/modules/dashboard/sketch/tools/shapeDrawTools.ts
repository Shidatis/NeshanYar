import { predefinedShapeTools } from "./predefinedShapes";
import { rectangleTool } from "@/modules/dashboard/sketch/tools/rectangle";
import { circleTool } from "@/modules/dashboard/sketch/tools/circle";
import { ellipseTool } from "@/modules/dashboard/sketch/tools/ellipse";
import { triangleTool } from "@/modules/dashboard/sketch/tools/triangle";
import { pentagonTool } from "@/modules/dashboard/sketch/tools/pentagon";
import { starTool } from "@/modules/dashboard/sketch/tools/star";

import type { Size } from "@/modules/dashboard/sketch/domain/documents";
import type { CreateItemToolDefinition } from "@/modules/dashboard/sketch/registry/ToolRegistry.types";
import { createToolRegistry } from "@/modules/dashboard/sketch/registry/createToolRegistry";

/**
 * Shape tools that use the shared draw pointer controller (Stage 40).
 * Text is intentionally excluded — it stays a create-item tool but not drag-draw.
 * Ruler / import / open are commands, not registered here.
 */
export const SHAPE_DRAW_TOOLS: readonly CreateItemToolDefinition[] = [
  rectangleTool,
  circleTool,
  ellipseTool,
  triangleTool,
  pentagonTool,
  starTool,
  ...predefinedShapeTools,
];

const SHAPE_DRAW_TOOL_IDS = new Set(SHAPE_DRAW_TOOLS.map((tool) => tool.id));

export function isShapeDrawToolId(toolId: string | undefined): boolean {
  return typeof toolId === "string" && SHAPE_DRAW_TOOL_IDS.has(toolId);
}

export function createShapeDrawToolRegistry() {
  return createToolRegistry([...SHAPE_DRAW_TOOLS]);
}

// ---------------------------------------------------------------------------
// Click vs drag (Stage 40-B)
// ---------------------------------------------------------------------------

/**
 * Pointer travel (CSS px, zoom independent) below which a press is a click.
 * Same value as DesignNext TEXT_CREATE_DRAG_THRESHOLD (main.js:200) and the
 * Stage 40 spec (2.1). Converted to document units with the current zoom.
 */
export const CLICK_DRAG_THRESHOLD_CSS_PX = 4;

/**
 * Default click sizes, copied verbatim from DesignNext (read-only source):
 * DesignNext/public/js/designnext/tools/designs-shapes.js, SHAPE_DEFS
 * (lines 90-138): rect 240×150, ellipse 240×160, circle 180×180,
 * pentagon 180×180, star 190×190, triangle 180×180.
 *
 * They are SCREEN (CSS) pixels: DesignNext's addShapeItem divides them by the
 * current zoom (sizeAtCurrentZoom), so a new shape has the same on-screen size
 * at every zoom.
 */
export const DESIGNNEXT_SHAPE_CLICK_SIZES_CSS_PX: Readonly<
  Record<string, Readonly<Size>>
> = {
  ...Object.fromEntries(predefinedShapeTools.map(tool => [tool.id, { width: 180, height: 120 }])),
  diamond: { width: 180, height: 180 },
  hexagon: { width: 180, height: 180 },
  octagon: { width: 180, height: 180 },
  rectangle: { width: 240, height: 150 }, // DesignNext "rect"
  ellipse: { width: 240, height: 160 },
  circle: { width: 180, height: 180 },
  pentagon: { width: 180, height: 180 },
  star: { width: 190, height: 190 },
  triangle: { width: 180, height: 180 },
};

/**
 * Port of DesignNext sizeAtCurrentZoom (designs-shapes.js:140-144):
 * max(8, round(px / zoom, 0.1)).
 */
export function designNextSizeAtZoom(px: number, zoom: number): number {
  const z = zoom > 0 && Number.isFinite(zoom) ? zoom : 1;
  const scaled = px / z;
  return Math.max(8, Math.round(scaled * 10) / 10);
}

/**
 * Document-space size of a click-created shape.
 * `documentUnitsPerCssPixel` = 1 / zoom (see getDocumentUnitsPerCssPixel).
 * Null for non-shape tools.
 */
export function getShapeClickSize(
  toolId: string | undefined,
  documentUnitsPerCssPixel: number,
): Size | null {
  if (!toolId || !isShapeDrawToolId(toolId)) return null;

  const css = DESIGNNEXT_SHAPE_CLICK_SIZES_CSS_PX[toolId];

  if (!css) return null;

  const zoom =
    Number.isFinite(documentUnitsPerCssPixel) && documentUnitsPerCssPixel > 0
      ? 1 / documentUnitsPerCssPixel
      : 1;

  return {
    width: designNextSizeAtZoom(css.width, zoom),
    height: designNextSizeAtZoom(css.height, zoom),
  };
}
