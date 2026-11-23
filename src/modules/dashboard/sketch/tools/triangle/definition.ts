import { createPolygonItem } from "@/modules/dashboard/sketch/items/polygon";

import type {
  CreateItemToolDefinition,
} from "@/modules/dashboard/sketch/registry/ToolRegistry.types";

export const triangleTool: CreateItemToolDefinition = {
  id: "triangle",
  label: "مثلث",
  kind: "create-item",
  cursor: "default",
  itemType: "polygon",

  createItem: (context) => {
    return createPolygonItem(context, 3);
  },
};
