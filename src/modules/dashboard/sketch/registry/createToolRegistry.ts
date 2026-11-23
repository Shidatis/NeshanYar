
import type {
    ToolDefinition,
  } from "@/modules/dashboard/sketch/registry/ToolRegistry.types";
  
  /**
   * Tool Registry
   *
   * فقط تعاریف ابزارها را نگهداری می‌کند.
   * مسئول اجرای Pointer Event نیست.
   */
  export function createToolRegistry(
    definitions: readonly ToolDefinition[]
  ) {
    const tools = new Map<string, ToolDefinition>();
  
    for (const definition of definitions) {
      if (!definition.id.trim()) {
        throw new Error("Invalid tool ID");
      }
  
      if (tools.has(definition.id)) {
        throw new Error(
          `Duplicate tool definition: ${definition.id}`
        );
      }
  
      tools.set(definition.id, definition);
    }
  
    return {
      get(id: string): ToolDefinition | undefined {
        return tools.get(id);
      },
  
      has(id: string): boolean {
        return tools.has(id);
      },
  
      getAll(): readonly ToolDefinition[] {
        return [...tools.values()];
      },
    };
  }
  
  export type ToolRegistry =
    ReturnType<typeof createToolRegistry>;
  