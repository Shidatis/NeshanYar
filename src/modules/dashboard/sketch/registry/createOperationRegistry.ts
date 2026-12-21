import type {
  OperationContext,
  OperationDefinition,
} from "@/modules/dashboard/sketch/registry/OperationRegistry.types";

import type { SketchDocumentChange } from "@/modules/dashboard/sketch/domain/documents";

export function createOperationRegistry(
  definitions: readonly OperationDefinition[],
) {
  const operations = new Map<string, OperationDefinition>();

  for (const definition of definitions) {
    if (!definition.id.trim()) {
      throw new Error("Invalid operation ID");
    }

    if (operations.has(definition.id)) {
      throw new Error(`Duplicate operation: ${definition.id}`);
    }

    operations.set(definition.id, definition);
  }

  const getRequired = (id: string) => {
    const operation = operations.get(id);

    if (!operation) {
      throw new Error(`Unknown operation: ${id}`);
    }

    return operation;
  };

  return {
    get(id: string) {
      return operations.get(id);
    },

    has(id: string): boolean {
      return operations.has(id);
    },

    getAll(): readonly OperationDefinition[] {
      return [...operations.values()];
    },

    canExecute(
      id: string,
      context: OperationContext,
      payload?: unknown,
    ): boolean {
      return getRequired(id).canExecute(context, payload);
    },

    buildChange(
      id: string,
      context: OperationContext,
      payload?: unknown,
    ): SketchDocumentChange | null {
      const operation = getRequired(id);

      if (!operation.canExecute(context, payload)) {
        return null;
      }

      return operation.buildChange(context, payload);
    },
  };
}

export type OperationRegistry = ReturnType<typeof createOperationRegistry>;
