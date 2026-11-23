export {
  createItemRegistry,
  type ItemRegistry,
} from "@/modules/dashboard/sketch/registry/createItemRegistry";

export type {
  ItemDefinition,
  CreateItemContext,
} from "@/modules/dashboard/sketch/registry/ItemRegistry.types";

export { createToolRegistry } from "@/modules/dashboard/sketch/registry/createToolRegistry";

export type { ToolRegistry } from "@/modules/dashboard/sketch/registry/createToolRegistry";

export type {
  ToolDefinition,
  ToolCursor,
  InteractionToolDefinition,
  CreateItemToolDefinition,
} from "@/modules/dashboard/sketch/registry/ToolRegistry.types";

export { createCommandRegistry } from "@/modules/dashboard/sketch/registry/createCommandRegistry";

export type { CommandRegistry } from "@/modules/dashboard/sketch/registry/createCommandRegistry";

export type {
  CommandContext,
  CommandDefinition,
  HistoryCommands,
  DocumentIOCommands,
} from "@/modules/dashboard/sketch/registry/CommandRegistry.types";
export { createOperationRegistry } from "@/modules/dashboard/sketch/registry/createOperationRegistry";

export type { OperationRegistry } from "@/modules/dashboard/sketch/registry/createOperationRegistry";

export type {
  OperationContext,
  OperationDefinition,
} from "@/modules/dashboard/sketch/registry/OperationRegistry.types";
