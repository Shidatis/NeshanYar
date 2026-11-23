
import {
    textDefinition,
  } from "@/modules/dashboard/sketch/items/text";
  
  import type {
    CreateItemToolDefinition,
  } from "@/modules/dashboard/sketch/registry/ToolRegistry.types";
  
  export const textTool: CreateItemToolDefinition = {
    id: "text",
    label: "متن",
    kind: "create-item",
    cursor: "text",
  
    itemType: "text",
  
    createItem: (context) => {
      return textDefinition.create(context);
    },
  };
  