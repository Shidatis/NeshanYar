import { createPolygonItem } from "@/modules/dashboard/sketch/items/polygon";

import type {
  CreateItemToolDefinition,
} from "../../registry/ToolRegistry.types";

export const pentagonTool: CreateItemToolDefinition = {
  id: "pentagon",
  label: "پنج‌ضلعی",
  kind: "create-item",
  cursor: "default",

  itemType: "polygon",

  createItem: (context) => {
    return createPolygonItem(context, 5);
  },
};
