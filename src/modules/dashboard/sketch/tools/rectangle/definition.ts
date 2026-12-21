import { rectangleDefinition } from "@/modules/dashboard/sketch/items/rectangle";

import type {
  CreateItemToolDefinition,
} from "@/modules/dashboard/sketch/registry/ToolRegistry.types";

export const rectangleTool: CreateItemToolDefinition = {
  id: "rectangle",
  label: "مستطیل",
  kind: "create-item",
  cursor: "default",
  itemType: "rectangle",

  createItem: (context) => {
    return rectangleDefinition.create(context);
  },
};
