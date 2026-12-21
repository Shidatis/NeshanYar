import { ellipseDefinition } from "@/modules/dashboard/sketch/items/ellipse";

import type {
  CreateItemToolDefinition,
} from "@/modules/dashboard/sketch/registry/ToolRegistry.types";

export const ellipseTool: CreateItemToolDefinition = {
  id: "ellipse",
  label: "بیضی",
  kind: "create-item",
  cursor: "default",
  itemType: "ellipse",

  createItem: (context) => {
    // Drag size from the draw controller; defaults live in ellipseDefinition.
    return ellipseDefinition.create(context);
  },
};
