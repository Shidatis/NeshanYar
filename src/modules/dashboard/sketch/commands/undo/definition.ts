
import type {
    CommandDefinition,
  } from "@/modules/dashboard/sketch/registry/CommandRegistry.types";
  
  export const undoCommand: CommandDefinition = {
    id: "undo",
    label: "بازگردانی",
  
    canExecute: ({ history }) => {
      return history.canUndo();
    },
  
    execute: ({ history }) => {
      history.undo();
    },
  };
  