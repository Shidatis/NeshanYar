
import type {
    CommandDefinition,
  } from "@/modules/dashboard/sketch/registry/CommandRegistry.types";
  
export const exportCommand: CommandDefinition = {
    id: "export",
    label: "خروجی گرفتن",
  
    canExecute: ({ documentIO }) => {
      return Boolean(documentIO?.exportDocument);
    },
  
    execute: async ({ documentIO }) => {
      if (!documentIO?.exportDocument) {
        throw new Error("Export service unavailable");
      }
  
      await documentIO.exportDocument();
    },
};
  