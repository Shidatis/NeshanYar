import { ellipseDefinition } from "@/modules/dashboard/sketch/items/ellipse";

import type {
  CreateItemToolDefinition,
} from "@/modules/dashboard/sketch/registry/ToolRegistry.types";

export const circleTool: CreateItemToolDefinition = {
  id: "circle",
  label: "دایره",
  kind: "create-item",
  cursor: "default",
  itemType: "ellipse",

  createItem: (context) => {
    const item = ellipseDefinition.create(context);

    const diameter = 100;

    return {
      ...item,
      name: "دایره",

      size: {
        width: diameter,
        height: diameter,
      },

      transform: {
        ...item.transform,
        e: context.center.x - diameter / 2,
        f: context.center.y - diameter / 2,
      },
    };
  },
};
