import type { ViewportState } from "../viewport/viewport";
import { createViewportStore } from "@/modules/dashboard/sketch/application/viewport/ViewportStore";
import { SketchDocument } from "@/modules/dashboard/sketch/domain/documents";
import { createSketchEditorStore } from "@/modules/dashboard/sketch/store/Editor.store";
import { createSketchDocumentStore } from "@/modules/dashboard/sketch/store/Document.store";
import { createSelectionRotationState } from "@/modules/dashboard/sketch/application/interactions/rotation/selectionRotationState";
import { createSelectionPivotState } from "@/modules/dashboard/sketch/application/interactions/rotation/rotationPivot";
import {
  createTextEditSession,
  createTextPropertyPreview,
} from "@/modules/dashboard/sketch/application/interactions/text/textEditSession";
import {
  fitPageToViewport,
  resizeViewportKeepingCenter,
  type ViewportSize,
} from "@/modules/dashboard/sketch/application/viewport/viewport";
import { createSketchClipboard } from "@/modules/dashboard/sketch/application/clipboard/createSketchClipboard";
import { MIN_ZOOM, MAX_ZOOM } from "../viewport/viewport";

import { unionBounds } from "../../domain/transform/bounds";

import { resolveSketchGeometryBounds } from "../../domain/transform/sketchBoundsResolver";

/**
 * Sketch Session
 *
 * ارتباط بین Document Store
 * و Editor Store را مدیریت می‌کند.
 *
 * هیچ وابستگی به React یا Canvas ندارد.
 */

export function createSketchSession(initialDocument: SketchDocument, restoredViewport?: ViewportState) {
  // A new document session starts at the default viewport.
  const viewportStore = createViewportStore();
  if (restoredViewport) viewportStore.setViewport(restoredViewport);
  const documentStore = createSketchDocumentStore(initialDocument);
  let lastCanvasSize: ViewportSize | null = null;

  const isValidCanvasSize = (size: ViewportSize) =>
    Number.isFinite(size.width) &&
    Number.isFinite(size.height) &&
    size.width > 0 &&
    size.height > 0;

  const centerPage = (
    size: ViewportSize,
    page = documentStore.getState().getDocument().page,
  ) => {
    if (!isValidCanvasSize(size)) return;

    const { zoom } = viewportStore.getState();

    viewportStore.setViewport({
      zoom,
      offsetX: (size.width - page.width * zoom) / 2,
      offsetY: (size.height - page.height * zoom) / 2,
    });
  };

  const isPageCentered = (size: ViewportSize, page: SketchDocument["page"]) => {
    const viewport = viewportStore.getState();

    const expectedX = (size.width - page.width * viewport.zoom) / 2;

    const expectedY = (size.height - page.height * viewport.zoom) / 2;

    return (
      Math.abs(viewport.offsetX - expectedX) <= 0.5 &&
      Math.abs(viewport.offsetY - expectedY) <= 0.5
    );
  };

  /**
   * E-41-E-1: the one page-fit contract shared by the initial fit (first
   * valid canvas measurement) and the user Fit to Page command. Reads the
   * page from the Document and changes only the viewport (no Document
   * change, no History, Selection untouched). Invalid sizes: safe no-op.
   */
  const fitPageToCanvas = (size: ViewportSize): boolean => {
    const page = documentStore.getState().getDocument().page;
    if (!isValidCanvasSize(size) || !isValidCanvasSize(page)) return false;

    viewportStore.setViewport(fitPageToViewport(page, size));
    return true;
  };

  /**
   * E-41-E-1 Fit to Page command: fits the page into the latest measured
   * canvas size (kept current by updateCanvasSize / ResizeObserver).
   * No-op (false) before the first valid measurement.
   */
  const fitToPage = (): boolean =>
    lastCanvasSize ? fitPageToCanvas(lastCanvasSize) : false;
  const focusExportPoint = ({ x, y }: { x: number; y: number }) => {
    if (!lastCanvasSize || !Number.isFinite(x) || !Number.isFinite(y)) return;
    const zoom = Math.min(MAX_ZOOM, Math.max(4, viewportStore.getState().zoom));
    viewportStore.setViewport({
      zoom,
      offsetX: lastCanvasSize.width / 2 - x * zoom,
      offsetY: lastCanvasSize.height / 2 - y * zoom,
    });
  };

  const fitToItems = (ids: readonly string[]): boolean => {
    if (!lastCanvasSize || !ids.length) return false;

    const document = documentStore.getState().getDocument();
    const selected = new Set(ids);

    const items = document.items.filter(
      (item) => selected.has(item.id) && item.visible,
    );

    const bounds = unionBounds(items.map(resolveSketchGeometryBounds));

    if (!bounds) return false;

    const { width, height } = lastCanvasSize;
    const padding = 72;

    const availableWidth = Math.max(1, width - padding);
    const availableHeight = Math.max(1, height - padding);

    const zoom = Math.min(
      MAX_ZOOM,
      Math.max(
        MIN_ZOOM,
        Math.min(
          availableWidth / Math.max(bounds.width, 0.0001),
          availableHeight / Math.max(bounds.height, 0.0001),
        ) * 0.88,
      ),
    );

    viewportStore.setViewport({
      zoom,
      offsetX: width / 2 - (bounds.x + bounds.width / 2) * zoom,

      offsetY: height / 2 - (bounds.y + bounds.height / 2) * zoom,
    });

    return true;
  };

  const updateCanvasSize = (size: ViewportSize) => {
    if (!isValidCanvasSize(size)) return;

    const previousSize = lastCanvasSize;

    if (
      previousSize?.width === size.width &&
      previousSize.height === size.height
    ) {
      return;
    }

    lastCanvasSize = { ...size };

    // Saved offsets belong to the previous canvas. Restore only the zoom
    // when positioning the page for the first time on this canvas.
    if (!previousSize) {
      if (restoredViewport) centerPage(size);
      else fitPageToCanvas(size);
      return;
    }

    // Later resizes: preserve the document-space center.
    const nextViewport = resizeViewportKeepingCenter(
      viewportStore.getState(),
      previousSize,
      size,
    );

    viewportStore.setViewport(nextViewport);
  };

  const editorStore = createSketchEditorStore();
  const clipboard = createSketchClipboard();
  const rotationState = createSelectionRotationState();
  // T-151: shared rotation pivot (drag, overlay, numeric).
  const pivotState = createSelectionPivotState();
  // Stage 40-D: the one text being edited (committed as one change).
  const textEdit = createTextEditSession();
  // Stage 40-E: panel font family / size preview (render only, no History).
  const textPreview = createTextPropertyPreview();
  /**
   * هماهنگ‌سازی انتخاب با آیتم‌های
   * موجود در سند.
   */
  const reconcileSelection = () => {
    const document = documentStore.getState().getDocument();

    // Hidden items are not selectable (stage 38-R-2, A-3):
    // any document change that hides a selected item, including
    // undo/redo, prunes it here. Selection has no history.
    const availableIds = document.items
      .filter((item) => item.visible !== false)
      .map((item) => item.id);

    editorStore.getState().reconcileSelection(availableIds);
  };

  // هماهنگ‌سازی اولیه
  reconcileSelection();

  /**
   * گوش‌دادن به تغییرات سند.
   *
   * با هر تغییر واقعی سند،
   * انتخاب‌های نامعتبر حذف می‌شوند.
   */

  const unsubscribe = documentStore.subscribe((state, previousState) => {
    const before = previousState.history.present;
    const after = state.history.present;

    if (after === before) return;

    const pageChanged =
      before.page.width !== after.page.width ||
      before.page.height !== after.page.height;
    if (
      pageChanged &&
      lastCanvasSize &&
      isPageCentered(lastCanvasSize, before.page)
    ) {
      centerPage(lastCanvasSize, after.page);
    }

    // Undo/Redo restores an existing document object.
    const restoredFromHistory =
      previousState.history.past.includes(after) ||
      previousState.history.future.includes(after);

    if (!restoredFromHistory) {
      rotationState.preserve(before, after, editorStore.getState().selectedIds);
      pivotState.preserve(before, after, editorStore.getState().selectedIds);
    }

    reconcileSelection();
  });

  const unsubscribeSelection = editorStore.subscribe((state, previousState) => {
    if (state.selectedIds !== previousState.selectedIds) {
      rotationState.syncSelection(state.selectedIds);
      pivotState.syncSelection(state.selectedIds);
    }
  });

  /**
   * آزادکردن ارتباط Storeها.
   */
  const dispose = () => {
    unsubscribe();
    unsubscribeSelection();
    viewportStore.dispose();
    clipboard.clear();
  };

  return {
    viewportStore,
    setPageOrientation: (orientation: "landscape" | "portrait") => {
      const { page } = documentStore.getState().getDocument();
      const width =
        orientation === "landscape"
          ? Math.max(page.width, page.height)
          : Math.min(page.width, page.height);
      const height =
        orientation === "landscape"
          ? Math.min(page.width, page.height)
          : Math.max(page.width, page.height);
      if (width === page.width && height === page.height) return;
      documentStore
        .getState()
        .applyChange({ page: { width, height } }, "جهت صفحه تغییر کرد");
    },
    centerPage,
    focusExportPoint,
    fitToPage,
    updateCanvasSize,
    documentStore,
    editorStore,
    clipboard,
    rotationState,
    pivotState,
    textEdit,
    textPreview,
    dispose,
    fitToItems,
  };
}

export type SketchSession = ReturnType<typeof createSketchSession>;
