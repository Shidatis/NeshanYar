
import type {
    CommandContext,
    CommandDefinition,
  } from "./CommandRegistry.types";
  
  export function createCommandRegistry(
    definitions: readonly CommandDefinition[]
  ) {
    const commands = new Map<
      string,
      CommandDefinition
    >();
  
    for (const definition of definitions) {
      if (!definition.id.trim()) {
        throw new Error("Invalid command ID");
      }
  
      if (commands.has(definition.id)) {
        throw new Error(
          `Duplicate command definition: ${definition.id}`
        );
      }
  
      commands.set(definition.id, definition);
    }
  
    return {
      get(id: string) {
        return commands.get(id);
      },
  
      has(id: string): boolean {
        return commands.has(id);
      },
  
      getAll(): readonly CommandDefinition[] {
        return [...commands.values()];
      },
  
      canExecute(
        id: string,
        context: CommandContext
      ): boolean {
        const command = commands.get(id);
  
        if (!command) {
          throw new Error(`Unknown command: ${id}`);
        }
  
        return command.canExecute(context);
      },
  
      async execute(
        id: string,
        context: CommandContext
      ): Promise<boolean> {
        const command = commands.get(id);
  
        if (!command) {
          throw new Error(`Unknown command: ${id}`);
        }
  
        if (!command.canExecute(context)) {
          return false;
        }
  
        await command.execute(context);
  
        return true;
      },
    };
  }
  
  export type CommandRegistry =
    ReturnType<typeof createCommandRegistry>;
  