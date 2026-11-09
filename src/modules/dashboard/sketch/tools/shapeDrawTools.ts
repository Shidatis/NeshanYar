import { rectangleTool } from "@/modules/dashboard/sketch/tools/rectangle";
import { circleTool } from "@/modules/dashboard/sketch/tools/circle";
import { ellipseTool } from "@/modules/dashboard/sketch/tools/ellipse";
import { triangleTool } from "@/modules/dashboard/sketch/tools/triangle";
import { pentagonTool } from "@/modules/dashboard/sketch/tools/pentagon";
import { starTool } from "@/modules/dashboard/sketch/tools/star";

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
];

const SHAPE_DRAW_TOOL_IDS = new Set(SHAPE_DRAW_TOOLS.map((tool) => tool.id));

export function isShapeDrawToolId(toolId: string | undefined): boolean {
  return typeof toolId === "string" && SHAPE_DRAW_TOOL_IDS.has(toolId);
}

export function createShapeDrawToolRegistry() {
  return createToolRegistry([...SHAPE_DRAW_TOOLS]);
}
