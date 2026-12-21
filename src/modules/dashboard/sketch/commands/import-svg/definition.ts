
import type {
    CommandDefinition,
  } from "@/modules/dashboard/sketch/registry/CommandRegistry.types";
  
export const importSvgCommand: CommandDefinition = {
    id: "import-svg",
    label: "وارد کردن SVG",
  
    canExecute: ({ documentIO }) => {
      return Boolean(
        documentIO?.importSvgIntoCurrentDocument
      );
    },
  
    execute: async ({ documentIO }) => {
      if (!documentIO?.importSvgIntoCurrentDocument) {
        throw new Error("SVG Import service unavailable");
      }
  
      await documentIO.importSvgIntoCurrentDocument();
    },
};
  