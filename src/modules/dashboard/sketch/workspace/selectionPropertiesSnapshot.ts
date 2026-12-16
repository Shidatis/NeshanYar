import { getTextMetricsVersion, subscribeTextMetrics } from "../domain/text/textMetrics";
import type { SketchSession } from "../application/editor/SketchSession";
import { fromDocumentUnit } from "../domain/documents";
import { getShapeProperties } from "../operations/set-shape-property/definition";
import { getGroupSelectionProperties, isGroupSelection } from "../operations/set-shape-property/groupSelectionProperties";
import {
  getItemEditorRotation,
  normalizeEditorAngle,
} from "../application/interactions/rotation/rotationAngle";
import { getTextWorldSize } from "../application/interactions/text/resizeTextItem";
import { isGeometryBoundsSupported } from "../domain/transform/sketchBoundsResolver";
import type { createTransformPreviewStore } from "./transformPreview";

/** Values shown by the W / H / Rotation fields (display units). */
export type SelectionPropertyValues = {
  readonly id: string;
  readonly width?: number;
  readonly height?: number;
  readonly rotation?: number;
  readonly dimensionsReadOnly?: boolean;
};

type PreviewStore = ReturnType<typeof createTransformPreviewStore>;

/**
 * T-150: stable snapshot of the W / H / Rotation values, live during a
 * gesture preview. getSnapshot recomputes only when the preview, document or
 * selection reference changes, and returns the PREVIOUS object when the
 * values are equal, so a Move (W / H / Rotation unchanged) re-renders nothing.
 * Same derivation as before (preview document, committed rotation state +
 * preview delta for multi-selection).
 */
export function createSelectionPropertiesReader(
  session: SketchSession,
  previewStore: PreviewStore | null,
) {
  let inputs: readonly unknown[] | null = null;
  let value: SelectionPropertyValues | null = null;

  const compute = (): SelectionPropertyValues | null => {
    const preview = previewStore?.getSnapshot() ?? null;
    const document = session.documentStore.getState().getDocument();
    const selectedIds = session.editorStore.getState().selectedIds;
    const propertyDocument = preview?.document ?? document;
    const edit = session.textEdit.getSnapshot();
    const editingText = edit !== null;
    const textItem = edit?.draft ?? (selectedIds.length === 1
      ? propertyDocument.items.find((item) => item.id === selectedIds[0] && item.visible && item.type === "text")
      : undefined);
    if (textItem?.type === "text") {
      const world = getTextWorldSize(textItem);
      return {
        id: textItem.id,
        width: world
          ? fromDocumentUnit(world.width, document.displayUnit)
          : undefined,
        height: world
          ? fromDocumentUnit(world.height, document.displayUnit)
          : undefined,
        rotation: editingText ? undefined : getItemEditorRotation(textItem),
        // Editable while typing (draft) and after commit when selected.
        dimensionsReadOnly: false,
      };
    }

    let dimensions: { width: number; height: number } | null = null;
    let rotation: number | undefined;
    if (isGroupSelection(propertyDocument, selectedIds)) {
      const group = getGroupSelectionProperties(propertyDocument, selectedIds);
      const selected = new Set(selectedIds);
      const items = group
        ? []
        : propertyDocument.items.filter((item) => selected.has(item.id));
      const canRotate =
        group ||
        (!editingText &&
          items.length === selectedIds.length &&
          items.some((item) => item.type === "text") &&
          items.every(
            (item) => item.visible && isGeometryBoundsSupported(item),
          ));
      const committedAngle = canRotate
        ? session.rotationState.getAngle(document, selectedIds)
        : null;
      dimensions = committedAngle === null ? null : group;
      if (committedAngle !== null) {
        rotation = normalizeEditorAngle(
          committedAngle + (preview?.rotationDeltaDegrees ?? 0),
        );
      }
    } else if (selectedIds.length === 1) {
      const item = propertyDocument.items.find(
        (candidate) => candidate.id === selectedIds[0],
      );
      if (item?.visible) {
        const shape = getShapeProperties(item);
        dimensions = shape;
        rotation = shape?.rotation;
        if (
          item.type === "text" &&
          !editingText &&
          isGeometryBoundsSupported(item) &&
          Object.values(item.transform).every(Number.isFinite)
        ) {
          rotation = getItemEditorRotation(item);
        }
      }
    }

    return dimensions || rotation !== undefined
      ? {
          id: selectedIds.join("|"),
          width: dimensions
            ? fromDocumentUnit(dimensions.width, document.displayUnit)
            : undefined,
          height: dimensions
            ? fromDocumentUnit(dimensions.height, document.displayUnit)
            : undefined,
          rotation,
        }
      : null;
  };

  const getSnapshot = (): SelectionPropertyValues | null => {
    const next = [
      previewStore?.getSnapshot() ?? null,
      session.documentStore.getState().getDocument(),
      session.editorStore.getState().selectedIds,
      session.textEdit.getSnapshot(),
      getTextMetricsVersion(),
    ];
    if (inputs && next.every((input, index) => input === inputs![index])) {
      return value;
    }
    inputs = next;
    const computed = compute();
    if (
      computed === value ||
      (computed &&
        value &&
        computed.id === value.id &&
        computed.dimensionsReadOnly === value.dimensionsReadOnly &&
        Object.is(computed.width, value.width) &&
        Object.is(computed.height, value.height) &&
        Object.is(computed.rotation, value.rotation))
    ) {
      return value;
    }
    value = computed;
    return value;
  };

  const subscribe = (listener: () => void) => {
    const unsubscribers = [
      previewStore?.subscribe(listener),
      session.documentStore.subscribe(listener),
      session.editorStore.subscribe(listener),
      session.textEdit.subscribe(listener),
      subscribeTextMetrics(listener),
      // The document publishes first; the final group angle is recorded
      // afterward by both numeric rotation and the canvas gesture.
      session.rotationState.subscribe(() => {
        inputs = null;
        listener();
      }),
    ];
    return () => unsubscribers.forEach((unsubscribe) => unsubscribe?.());
  };

  return { getSnapshot, subscribe };
}
