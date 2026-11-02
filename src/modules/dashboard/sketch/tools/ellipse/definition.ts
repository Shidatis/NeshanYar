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
    const item = ellipseDefinition.create(context);

    const width = 140;
    const height = 90;

    return {
      ...item,

      size: {
        width,
        height,
      },

      transform: {
        ...item.transform,
        e: context.center.x - width / 2,
        f: context.center.y - height / 2,
      },
    };
  },
};
