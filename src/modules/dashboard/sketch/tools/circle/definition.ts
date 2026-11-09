import { ellipseDefinition } from "@/modules/dashboard/sketch/items/ellipse";

import type {
  CreateItemToolDefinition,
} from "@/modules/dashboard/sketch/registry/ToolRegistry.types";

/**
 * Circle diameter rule (Stage 40):
 * diameter = max(dragWidth, dragHeight) from CreateItemContext.size.
 * Without size (default-size APIs), diameter = 100.
 * The resulting ellipse item always has width === height === diameter,
 * centered on context.center.
 */
export function circleDiameterFromDragSize(size?: {
  width: number;
  height: number;
}): number {
  if (!size) {
    return 100;
  }

  const diameter = Math.max(size.width, size.height);

  if (!Number.isFinite(diameter) || diameter <= 0) {
    throw new Error("Circle diameter must be finite and positive");
  }

  return diameter;
}

export const circleTool: CreateItemToolDefinition = {
  id: "circle",
  label: "دایره",
  kind: "create-item",
  cursor: "default",
  itemType: "ellipse",

  createItem: (context) => {
    const diameter = circleDiameterFromDragSize(context.size);

    const item = ellipseDefinition.create({
      ...context,
      size: {
        width: diameter,
        height: diameter,
      },
    });

    return {
      ...item,
      name: "دایره",
    };
  },
};
