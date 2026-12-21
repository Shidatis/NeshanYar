import { describe, expect, it } from "vitest";

import {
  SKETCH_SCHEMA_VERSION,
  type SketchDocument,
} from "@/modules/dashboard/sketch/domain/documents";
import { createSketchDocumentStore } from "@/modules/dashboard/sketch/store/Document.store";
import {
  createLocalSketchStorage,
  type KeyValueStore,
} from "./sketchDocumentStorage";
import { createSketchAutosave } from "./sketchAutosave";

const doc = (name = "سند"): SketchDocument => ({
  id: "doc-1",
  schemaVersion: SKETCH_SCHEMA_VERSION,
  name,
  page: { width: 793.7, height: 1122.5 },
  displayUnit: "mm",
  items: [
    {
      id: "r1",
      type: "rectangle",
      visible: true,
      transform: { a: 1, b: 0, c: 0, d: 1, e: 10, f: 20 },
      size: { width: 50, height: 30 },
      fill: "#ff0000",
      stroke: null,
    } as unknown as SketchDocument["items"][number],
  ],
  customFonts: [],
});

function memoryStore(): KeyValueStore & { data: Map<string, string> } {
  const data = new Map<string, string>();
  return {
    data,
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => void data.set(key, value),
  };
}

function manualTimers() {
  let pending: (() => void) | null = null;
  return {
    setTimer: (fn: () => void) => ((pending = fn), 1),
    clearTimer: () => void (pending = null),
    flush: () => {
      const fn = pending;
      pending = null;
      fn?.();
    },
    hasPending: () => pending !== null,
  };
}

describe("local sketch storage", () => {
  it("round-trips a document record", () => {
    const kv = memoryStore();
    const storage = createLocalSketchStorage(kv, "k");
    expect(storage.load()).toEqual({ status: "empty" });
    const record = {
      format: 1 as const,
      schemaVersion: SKETCH_SCHEMA_VERSION,
      revision: 1,
      savedAt: 5,
      writerId: "w",
      document: doc(),
    };
    storage.save(record);
    const loaded = storage.load();
    expect(loaded.status).toBe("ok");
    expect(loaded.status === "ok" && loaded.record.document).toEqual(doc());
  });

  it("reports corrupt data and keeps a copy aside", () => {
    const kv = memoryStore();
    kv.setItem("k", "{not json");
    const result = createLocalSketchStorage(kv, "k").load();
    expect(result.status).toBe("corrupt");
    expect(kv.data.get("k.corrupt")).toBe("{not json");
    expect(kv.data.get("k")).toBe("{not json");
  });

  it("rejects structurally invalid documents", () => {
    const kv = memoryStore();
    const bad = { ...doc(), items: [{ id: "x", type: "rectangle", visible: true }] };
    kv.setItem(
      "k",
      JSON.stringify({ format: 1, schemaVersion: SKETCH_SCHEMA_VERSION, document: bad }),
    );
    expect(createLocalSketchStorage(kv, "k").load().status).toBe("corrupt");
  });

  it("reports unavailable storage", () => {
    expect(createLocalSketchStorage(null).load().status).toBe("unavailable");
  });
});

describe("sketch autosave", () => {
  it("debounces, saves the current document and never touches History", () => {
    const store = createSketchDocumentStore(doc());
    const kv = memoryStore();
    const timers = manualTimers();
    const autosave = createSketchAutosave(store, createLocalSketchStorage(kv, "k"), {
      ...timers,
      writerId: "me",
      now: () => 100,
    });
    expect(autosave.getStatus().state).toBe("unsaved");
    store.getState().applyChange({ remove: ["r1"] });
    const pastLength = store.getState().history.past.length;
    expect(autosave.getStatus().state).toBe("unsaved");
    expect(kv.data.has("k")).toBe(false);
    timers.flush();
    expect(autosave.getStatus().state).toBe("saved");
    expect(store.getState().history.past.length).toBe(pastLength);
    const saved = JSON.parse(kv.data.get("k")!);
    expect(saved.document.items).toEqual([]);
    expect(saved.writerId).toBe("me");
    autosave.dispose();
  });

  it("shows error (not saved) when the write fails", () => {
    const store = createSketchDocumentStore(doc());
    const timers = manualTimers();
    const autosave = createSketchAutosave(
      store,
      {
        load: () => ({ status: "empty" }),
        peek: () => null,
        save: () => {
          const error = new Error("exceeded the quota");
          error.name = "QuotaExceededError";
          throw error;
        },
      },
      timers,
    );
    store.getState().applyChange({ remove: ["r1"] });
    timers.flush();
    expect(autosave.getStatus().state).toBe("error");
    expect(autosave.getStatus().message).toMatch(/پر است/);
  });

  it("blocks a stale overwrite when another tab saved a newer record", () => {
    const store = createSketchDocumentStore(doc());
    const kv = memoryStore();
    const storage = createLocalSketchStorage(kv, "k");
    storage.save({
      format: 1,
      schemaVersion: SKETCH_SCHEMA_VERSION,
      revision: 1,
      savedAt: 10,
      writerId: "tab-a",
      document: doc(),
    });
    const timers = manualTimers();
    const autosave = createSketchAutosave(store, storage, {
      ...timers,
      writerId: "tab-b",
      baseline: { savedAt: 10, writerId: "tab-a", revision: 1 },
      initiallySaved: true,
    });
    expect(autosave.getStatus().state).toBe("saved");
    // Another tab writes a newer version.
    storage.save({
      format: 1,
      schemaVersion: SKETCH_SCHEMA_VERSION,
      revision: 2,
      savedAt: 20,
      writerId: "tab-a",
      document: doc("دیگری"),
    });
    store.getState().applyChange({ remove: ["r1"] });
    timers.flush();
    expect(autosave.getStatus().state).toBe("error");
    expect(JSON.parse(kv.data.get("k")!).document.name).toBe("دیگری");
  });

  it("rename through setDocumentProperties keeps History and Undo", () => {
    const store = createSketchDocumentStore(doc());
    store.getState().applyChange({ remove: ["r1"] });
    const before = store.getState().history;
    store.getState().setDocumentProperties({ name: "تابلو جدید" });
    const after = store.getState().history;
    expect(after.past.length).toBe(before.past.length);
    expect(after.future.length).toBe(before.future.length);
    expect(store.getState().getDocument().name).toBe("تابلو جدید");
    store.getState().undo();
    expect(store.getState().getDocument().name).toBe("تابلو جدید");
    expect(store.getState().getDocument().items).toHaveLength(1);
    store.getState().setDocumentProperties({ name: "تابلو جدید" });
    expect(store.getState().history).toBe(store.getState().history);
  });
});
