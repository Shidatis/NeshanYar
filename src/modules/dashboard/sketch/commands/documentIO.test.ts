
import {
    describe,
    expect,
    it,
    vi,
  } from "vitest";
  
  import {
    createCommandRegistry,
  } from "../registry";
  
  import type {
    CommandContext,
  } from "../registry/CommandRegistry.types";
  
  import { openCommand } from "./open";
  import { importSvgCommand } from "./import-svg";
  import { exportCommand } from "./export";
  
  function createContext(): CommandContext {
    return {
      history: {
        undo: vi.fn(),
        redo: vi.fn(),
        canUndo: vi.fn(() => false),
        canRedo: vi.fn(() => false),
      },
      documentIO: {
        openDocument: vi.fn(async () => {}),
        importSvgIntoCurrentDocument: vi.fn(async () => {}),
        exportDocument: vi.fn(async () => {}),
      },
    };
  }
  
  const registry = createCommandRegistry([
    openCommand,
    importSvgCommand,
    exportCommand,
  ]);
  
  describe("Sketch Document IO Commands", () => {
    it("registers all commands", () => {
      expect(registry.has("open")).toBe(true);
      expect(registry.has("import-svg")).toBe(true);
      expect(registry.has("export")).toBe(true);
    });
  
    it("executes Open", async () => {
      const context = createContext();
  
      expect(
        await registry.execute("open", context)
      ).toBe(true);
  
      expect(
        context.documentIO?.openDocument
      ).toHaveBeenCalledOnce();
    });
  
    it("executes Import SVG", async () => {
      const context = createContext();
  
      expect(
        await registry.execute("import-svg", context)
      ).toBe(true);
  
      expect(
        context.documentIO?.importSvgIntoCurrentDocument
      ).toHaveBeenCalledOnce();
    });
  
    it("executes Export", async () => {
      const context = createContext();
  
      expect(
        await registry.execute("export", context)
      ).toBe(true);
  
      expect(
        context.documentIO?.exportDocument
      ).toHaveBeenCalledOnce();
    });
  
    it("disables unavailable commands", async () => {
      const context = createContext();
  
      delete context.documentIO;
  
      expect(
        registry.canExecute("open", context)
      ).toBe(false);
  
      expect(
        await registry.execute("open", context)
      ).toBe(false);
  
      expect(
        registry.canExecute("import-svg", context)
      ).toBe(false);
  
      expect(
        registry.canExecute("export", context)
      ).toBe(false);
    });
  
    it("does not call history methods", async () => {
      const context = createContext();
  
      await registry.execute("open", context);
      await registry.execute("import-svg", context);
      await registry.execute("export", context);
  
      expect(context.history.undo)
        .not.toHaveBeenCalled();
  
      expect(context.history.redo)
        .not.toHaveBeenCalled();
    });
  
    it("propagates service errors", async () => {
      const context = createContext();
  
      context.documentIO!.openDocument = async () => {
        throw new Error("Open failed");
      };
  
      await expect(
        registry.execute("open", context)
      ).rejects.toThrow("Open failed");
    });
  
    it("keeps commands independent", async () => {
      const context = createContext();
  
      context.documentIO!.openDocument = undefined;
  
      expect(
        registry.canExecute("open", context)
      ).toBe(false);
  
      expect(
        registry.canExecute("import-svg", context)
      ).toBe(true);
  
      expect(
        registry.canExecute("export", context)
      ).toBe(true);
    });
  });
  