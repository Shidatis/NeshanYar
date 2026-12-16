import type { SketchSession } from "../../editor/SketchSession";
import { rotateSelectionOperation } from "../../../operations/rotate-selection/definition";
import { editorDeltaToSvgDelta, getItemEditorRotation } from "./rotationAngle";

export function commitNumericRotation(
  session: SketchSession,
  target: number,
): boolean {
  if (!Number.isFinite(target)) return false;
  const store = session.documentStore.getState();
  const document = store.getDocument();
  const { selectedIds } = session.editorStore.getState();
  if (
    session.textEdit.isEditing() &&
    document.items.some(
      (candidate) =>
        candidate.type === "text" && selectedIds.includes(candidate.id),
    )
  )
    return false;
  const item =
    selectedIds.length === 1
      ? document.items.find((candidate) => candidate.id === selectedIds[0])
      : undefined;
  const current = item && item.type !== "group"
    ? getItemEditorRotation(item)
    : session.rotationState.getAngle(document, selectedIds);
  if (current === null) return false;

  const delta = ((((target - current + 180) % 360) + 360) % 360) - 180;
  if (Math.abs(delta) < 1e-10) return false;
  const center = session.pivotState.getPivot(document, selectedIds);
  if (!center) return false;
  const change = rotateSelectionOperation.buildChange(
    { document, selectedIds },
    {
      center,
      angleDegrees: editorDeltaToSvgDelta(delta),
    },
  );
  if (!change) return false;

  store.applyChange(change, "اشکال چرخانده شدند");
  const after = session.documentStore.getState().getDocument();
  if (after === document) return false;
  session.pivotState.recordRotation(after, selectedIds, center);
  session.rotationState.recordRotation(document, after, selectedIds, delta);
  return true;
}
