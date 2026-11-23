
import type {
    CommandDefinition,
  } from "@/modules/dashboard/sketch/registry/CommandRegistry.types";
  
  export const redoCommand: CommandDefinition = {
    id: "redo",
    label: "باز انجام",
  
    canExecute: ({ history }) => {
      return history.canRedo();
    },
  
    execute: ({ history }) => {
      history.redo();
    },
  };
  