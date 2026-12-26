import { describe, expect, it } from "vitest";
import { loadSketchBoot, sketchStorageKey } from "./activeSketchDesign";
import {
  createLocalSketchStorage,
  parseStoredSketchRecord,
} from "./sketchDocumentStorage";
import { createSketchAutosave } from "./sketchAutosave";
import { createSketchSession } from "../editor/SketchSession";
import {
  MIN_ZOOM,
  MAX_ZOOM,
  ZOOM_FACTOR,
  screenToDocument,
} from "../viewport/viewport";
function memory() {
  const data = new Map<string, string>();
  return {
    data,
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => {
      data.set(k, v);
    },
  };
}
describe("active design lifecycle", () => {
  it("isolates drafts by account and workspace and leaves unowned data untouched", () => {
    const local = memory();
    const open = (user: string, workspace: string) => loadSketchBoot(null,
      createLocalSketchStorage(local, sketchStorageKey(user, workspace)));
    const legacy = loadSketchBoot(null, createLocalSketchStorage(local));
    const first = open("a", "one");
    expect(first.initiallySaved).toBe(true);
    expect(first.needsPageSetup).toBe(true);
    expect(open("b", "one").needsPageSetup).toBe(true);
    expect(open("a", "two").needsPageSetup).toBe(true);
    expect(open("a", "one").baseline).toEqual(first.baseline);
    expect(loadSketchBoot(null, createLocalSketchStorage(local)).baseline).toEqual(legacy.baseline);
  });
  it.each([
    [null, null, false],
    [null, "A", true],
    ["A", "A", false],
    ["A", "B", true],
    ["A", null, true],
  ] as const)("%s to %s", (before, after, reset) => {
    const kv = memory(),
      storage = createLocalSketchStorage(kv);
    const boot = loadSketchBoot(before, storage);
    const session = createSketchSession(boot.document);
    const autosave = createSketchAutosave(session.documentStore, storage, {
      ...boot,
    });
    session.documentStore.getState().setDocumentProperties({ name: "edited" });
    autosave.saveNow();
    autosave.dispose();
    const next = loadSketchBoot(after, storage);
    expect(next.document.name).toBe(reset ? "سند جدید" : "edited");
    expect(next.needsPageSetup).toBe(reset);
    expect(next.opportunityId).toBe(after);
    expect(kv.data.size).toBe(1);
    const fresh = createSketchSession(next.document);
    expect(fresh.editorStore.getState().activeToolId).toBe("select");
    expect(fresh.editorStore.getState().selectedIds).toEqual([]);
    expect(fresh.documentStore.getState().history.past).toEqual([]);
    expect(fresh.textEdit.getSnapshot()).toBeNull();
    expect(fresh.documentStore.getState().lastOperation).toBeNull();
  });
  it("cancels pending old save and rejects late async completion", () => {
    const storage = createLocalSketchStorage(memory()),
      a = loadSketchBoot("A", storage),
      old = createSketchSession(a.document);
    let current = "A";
    let timer: (() => void) | null = null;
    const autosave = createSketchAutosave(old.documentStore, storage, {
      ...a,
      isCurrent: () => current === "A",
      setTimer: (fn) => (timer = fn),
      clearTimer: () => {
        timer = null;
      },
    });
    old.documentStore.getState().setDocumentProperties({ name: "pending A" });
    const late = timer!;
    current = "B";
    autosave.dispose();
    const b = loadSketchBoot("B", storage);
    old.documentStore
      .getState()
      .setDocumentProperties({ name: "late async A" });
    late();
    expect(autosave.saveNow()).toBe(false);
    expect(loadSketchBoot("B", storage).document).toEqual(b.document);
    expect(timer).toBeNull();
  });
  it("loads legacy data only in independent context and tolerates corrupt data", () => {
    const kv = memory(),
      storage = createLocalSketchStorage(kv);
    loadSketchBoot(null, storage);
    const raw = JSON.parse(kv.getItem("neshanyar.sketch.document")!);
    delete raw.opportunityId;
    raw.document.name = "legacy";
    kv.setItem("neshanyar.sketch.document", JSON.stringify(raw));
    expect(loadSketchBoot(null, storage).document.name).toBe("legacy");
    expect(loadSketchBoot("A", storage).document.name).toBe("سند جدید");
    kv.setItem("neshanyar.sketch.document", "broken");
    expect(() => loadSketchBoot(null, storage)).not.toThrow();
  });
  it("restores clamped zoom and centers the page on the current canvas only at startup", () => {
    const storage = createLocalSketchStorage(memory()),
      boot = loadSketchBoot("A", storage),
      session = createSketchSession(boot.document);
    const save = createSketchAutosave(session.documentStore, storage, {
      ...boot,
      viewportStore: session.viewportStore,
    });
    session.viewportStore.setViewport({
      zoom: MAX_ZOOM * 2,
      offsetX: 70,
      offsetY: -30,
    });
    save.saveNow();
    save.dispose();
    const next = loadSketchBoot("A", storage);
    expect(next.viewport).toEqual({
      zoom: MAX_ZOOM,
      offsetX: 70,
      offsetY: -30,
    });
    for (const size of [{ width: 1200, height: 900 }, { width: 375, height: 610 }]) {
      const restored = createSketchSession(next.document, next.viewport);
      restored.updateCanvasSize({ width: 0, height: 0 });
      restored.updateCanvasSize(size);
      const { zoom, offsetX, offsetY } = restored.viewportStore.getState();
      expect(zoom).toBe(MAX_ZOOM);
      expect(offsetX + next.document.page.width * zoom / 2).toBeCloseTo(size.width / 2);
      expect(offsetY + next.document.page.height * zoom / 2).toBeCloseTo(size.height / 2);
      restored.viewportStore.pan(20, -10);
      restored.updateCanvasSize(size);
      expect(restored.viewportStore.getState()).toEqual({
        zoom, offsetX: offsetX + 20, offsetY: offsetY - 10,
      });
      restored.dispose();
    }
    expect(session.documentStore.getState().history.past).toEqual([]);
  });
  it("ignores malformed stored viewport", () => {
    const storage = createLocalSketchStorage(memory());
    loadSketchBoot(null, storage);
    const r = storage.load();
    if (r.status !== "ok") throw Error();
    expect(
      parseStoredSketchRecord(
        JSON.stringify({
          ...r.record,
          viewport: { zoom: 0, offsetX: 0, offsetY: 0 },
        }),
      ).viewport,
    ).toBeUndefined();
  });
});
describe("zoom limits", () => {
  it("uses 1% to 3000% and preserves anchor through repeated scale steps", () => {
    expect([MIN_ZOOM, MAX_ZOOM, ZOOM_FACTOR]).toEqual([0.01, 30, 1.2]);
    const boot = loadSketchBoot(null, createLocalSketchStorage(memory())),
      s = createSketchSession(boot.document),
      anchor = { x: 700, y: 450 };
    s.viewportStore.pan(-100, 80);
    const point = screenToDocument(s.viewportStore.getState(), anchor);
    for (let i = 0; i < 100; i++) s.viewportStore.scaleAt(ZOOM_FACTOR, anchor);
    expect(s.viewportStore.getState().zoom).toBe(MAX_ZOOM);
    for (let i = 0; i < 150; i++)
      s.viewportStore.scaleAt(1 / ZOOM_FACTOR, anchor);
    expect(s.viewportStore.getState().zoom).toBe(MIN_ZOOM);
    const result = screenToDocument(s.viewportStore.getState(), anchor);
    expect(result.x).toBeCloseTo(point.x, 7);
    expect(result.y).toBeCloseTo(point.y, 7);
    for (const zoom of [NaN, Infinity, 0, -1])
      expect(() =>
        s.viewportStore.setViewport({ zoom, offsetX: 0, offsetY: 0 }),
      ).toThrow();
    expect(s.documentStore.getState().history.past).toEqual([]);
  });
});
