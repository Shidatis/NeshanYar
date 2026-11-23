
import type {
    CommandDefinition,
  } from "@/modules/dashboard/sketch/registry/CommandRegistry.types";
  
  export const openCommand: CommandDefinition = {
    id: "open",
    label: "باز کردن",
  
    canExecute: ({ documentIO }) => {
      return Boolean(documentIO?.openDocument);
    },
  
    execute: async ({ documentIO }) => {
      if (!documentIO?.openDocument) {
        throw new Error("Open service unavailable");
      }
  
      await documentIO.openDocument();
    },
  };
  