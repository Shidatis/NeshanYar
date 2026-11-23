import { starDefinition } from "@/modules/dashboard/sketch/items/star";

import type {
  CreateItemToolDefinition,
} from "@/modules/dashboard/sketch/registry/ToolRegistry.types";

export const starTool: CreateItemToolDefinition = {
  id: "star",
  label: "ستاره",
  kind: "create-item",
  cursor: "default",
  itemType: "star",

  createItem: (context) => {
    return starDefinition.create(context);
  },
};
