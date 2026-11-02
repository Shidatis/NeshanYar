
import {
    describe,
    expect,
    it,
    vi,
  } from "vitest";
  
  import {
    createCommandRegistry,
  } from "./createCommandRegistry";
  
  import type {
    CommandContext,
  } from "./CommandRegistry.types";
  
  import { undoCommand } from "../commands/undo";
  import { redoCommand } from "../commands/redo";
  
  function createTestContext(): CommandContext {
    return {
      history: {
        undo: vi.fn(),
        redo: vi.fn(),
        canUndo: vi.fn(() => true),
        canRedo: vi.fn(() => true),
      },
    };
  }
  
  describe("Sketch Command Registry", () => {
    it("registers commands", () => {
      const registry = createCommandRegistry([
        undoCommand,
        redoCommand,
      ]);
  
      expect(registry.has("undo")).toBe(true);
      expect(registry.has("redo")).toBe(true);
    });
  
    it("rejects duplicate command IDs", () => {
      expect(() =>
        createCommandRegistry([
          undoCommand,
          undoCommand,
        ])
      ).toThrow("Duplicate command definition");
    });
  
    it("rejects empty command IDs", () => {
      expect(() =>
        createCommandRegistry([
          { ...undoCommand, id: "" },
        ])
      ).toThrow("Invalid command ID");
    });
  
    it("executes Undo", async () => {
      const registry = createCommandRegistry([
        undoCommand,
      ]);
  
      const context = createTestContext();
  
      const executed = await registry.execute(
        "undo",
        context
      );
  
      expect(executed).toBe(true);
      expect(context.history.undo).toHaveBeenCalledOnce();
    });
  
    it("executes Redo", async () => {
      const registry = createCommandRegistry([
        redoCommand,
      ]);
  
      const context = createTestContext();
  
      const executed = await registry.execute(
        "redo",
        context
      );
  
      expect(executed).toBe(true);
      expect(context.history.redo).toHaveBeenCalledOnce();
    });
  
    it("does not execute disabled commands", async () => {
      const registry = createCommandRegistry([
        undoCommand,
      ]);
  
      const context = createTestContext();
  
      vi.spyOn(context.history, "canUndo")
        .mockReturnValue(false);
  
      const executed = await registry.execute(
        "undo",
        context
      );
  
      expect(executed).toBe(false);
      expect(context.history.undo).not.toHaveBeenCalled();
    });
  
    it("rejects unknown commands", async () => {
      const registry = createCommandRegistry([
        undoCommand,
      ]);
  
      await expect(
        registry.execute("unknown", createTestContext())
      ).rejects.toThrow("Unknown command");
    });
  
    it("supports asynchronous commands", async () => {
      const execute = vi.fn(async () => {
        await Promise.resolve();
      });
  
      const registry = createCommandRegistry([
        {
          id: "async-test",
          label: "Async Test",
          canExecute: () => true,
          execute,
        },
      ]);
  
      const context = createTestContext();
  
      expect(
        await registry.execute("async-test", context)
      ).toBe(true);
  
      expect(execute).toHaveBeenCalledOnce();
    });
  
    it("returns commands in registration order", () => {
      const registry = createCommandRegistry([
        undoCommand,
        redoCommand,
      ]);
  
      expect(
        registry.getAll().map((command) => command.id)
      ).toEqual(["undo", "redo"]);
    });
  });
  