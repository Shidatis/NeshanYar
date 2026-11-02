import { describe, expect, it, vi } from "vitest";

import {
  SKETCH_SCHEMA_VERSION,
  type SketchDocument,
} from "../../domain/documents";

import { createSketchWorkspace } from "./SketchWorkspace";

function createDocument(id = "doc-1"): SketchDocument {
  return {
    id,
    schemaVersion: SKETCH_SCHEMA_VERSION,
    name: "Test Document",
    page: {
      width: 800,
      height: 600,
    },
    displayUnit: "mm",
    items: [],
    customFonts: [],
  };
}

describe("Sketch Workspace", () => {
  it("starts with a clean document", () => {
    const workspace = createSketchWorkspace(createDocument());

    expect(workspace.isDirty()).toBe(false);

    workspace.dispose();
  });

  it("tracks changes, undo and redo", () => {
    const workspace = createSketchWorkspace(createDocument());

    const store = workspace.getSession().documentStore;

    store.getState().applyChange({
      document: { name: "Changed" },
    });

    expect(workspace.isDirty()).toBe(true);

    store.getState().undo();

    expect(workspace.isDirty()).toBe(false);

    store.getState().redo();

    expect(workspace.isDirty()).toBe(true);

    workspace.dispose();
  });

  it("marks a saved snapshot as clean", () => {
    const workspace = createSketchWorkspace(createDocument());

    const session = workspace.getSession();

    session.documentStore.getState().applyChange({
      document: { name: "Changed" },
    });

    const snapshot = workspace.getDocument();

    expect(workspace.markSaved(snapshot, session)).toBe(true);

    expect(workspace.isDirty()).toBe(false);

    workspace.dispose();
  });

  it("preserves dirty state for an older saved snapshot", () => {
    const workspace = createSketchWorkspace(createDocument());

    const session = workspace.getSession();
    const store = session.documentStore;

    store.getState().applyChange({
      document: { name: "Version 1" },
    });

    const savedSnapshot = workspace.getDocument();

    store.getState().applyChange({
      document: { name: "Version 2" },
    });

    workspace.markSaved(savedSnapshot, session);

    expect(workspace.isDirty()).toBe(true);

    workspace.dispose();
  });

  it("opens a new document when clean", async () => {
    const workspace = createSketchWorkspace(createDocument());

    const result = await workspace.openDocument(createDocument("doc-2"));

    expect(result).toBe(true);
    expect(workspace.getDocument().id).toBe("doc-2");
    expect(workspace.isDirty()).toBe(false);

    workspace.dispose();
  });

  it("blocks opening dirty documents without confirmation", async () => {
    const workspace = createSketchWorkspace(createDocument());

    workspace
      .getSession()
      .documentStore.getState()
      .applyChange({
        document: { name: "Changed" },
      });

    const result = await workspace.openDocument(createDocument("doc-2"));

    expect(result).toBe(false);
    expect(workspace.getDocument().id).toBe("doc-1");
    expect(workspace.isDirty()).toBe(true);

    workspace.dispose();
  });

  it("preserves the document after cancellation", async () => {
    const workspace = createSketchWorkspace(createDocument());

    workspace
      .getSession()
      .documentStore.getState()
      .applyChange({
        document: { name: "Changed" },
      });

    const confirm = vi.fn(async () => false);

    const result = await workspace.openDocument(
      createDocument("doc-2"),
      confirm,
    );

    expect(result).toBe(false);
    expect(confirm).toHaveBeenCalledOnce();
    expect(workspace.getDocument().id).toBe("doc-1");

    workspace.dispose();
  });

  it("resets history and selection after confirmed open", async () => {
    const workspace = createSketchWorkspace(createDocument());

    const oldSession = workspace.getSession();

    oldSession.documentStore.getState().applyChange({
      document: { name: "Changed" },
    });

    oldSession.editorStore.getState().selectItems(["some-item"]);

    const result = await workspace.openDocument(
      createDocument("doc-2"),
      () => true,
    );

    const newSession = workspace.getSession();

    expect(result).toBe(true);
    expect(newSession).not.toBe(oldSession);
    expect(newSession.documentStore.getState().canUndo()).toBe(false);
    expect(newSession.editorStore.getState().selectedIds).toEqual([]);

    workspace.dispose();
  });

  it("does not discard changes made during confirmation", async () => {
    const workspace = createSketchWorkspace(createDocument());

    const store = workspace.getSession().documentStore;

    store.getState().applyChange({
      document: { name: "First Change" },
    });

    const result = await workspace.openDocument(
      createDocument("doc-2"),
      async () => {
        store.getState().applyChange({
          document: { name: "Second Change" },
        });

        return true;
      },
    );

    expect(result).toBe(false);
    expect(workspace.getDocument().id).toBe("doc-1");
    expect(workspace.getDocument().name).toBe("Second Change");

    workspace.dispose();
  });

  it("rejects an invalid document without replacing the session", async () => {
    const workspace = createSketchWorkspace(createDocument());

    const originalSession = workspace.getSession();

    await expect(
      workspace.openDocument({
        ...createDocument("invalid"),
        page: { width: 0, height: 0 },
      }),
    ).rejects.toThrow("Invalid document");

    expect(workspace.getSession()).toBe(originalSession);

    workspace.dispose();
  });
});
