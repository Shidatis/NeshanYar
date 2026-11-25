import {
  useCallback,
  useContext,
  useEffect,
  useState,
  useSyncExternalStore,
} from "react";
import { withTextPropertyPreview } from "@/modules/dashboard/sketch/application/interactions/text/textEditSession";
import type { SketchSession } from "@/modules/dashboard/sketch/application/editor/SketchSession";
import type { SketchDocument } from "@/modules/dashboard/sketch/domain/documents";
import {
  TransformPreviewContext,
  type SketchTransformPreview,
} from "../transformPreview";
import { createPreviewFrameScheduler } from "../previewFrameScheduler";

/**
 * Preview infrastructure shared by every gesture: the live preview document,
 * the Transform Preview context publisher, the per-frame scheduler and the
 * panel text-property preview (render only, no History).
 */
export function useWorkspacePreview(
  session: SketchSession,
  document: SketchDocument,
  onPreviewChange?: (preview: SketchTransformPreview | null) => void,
) {
  const previewStore = useContext(TransformPreviewContext);
  const publishTransformPreview = useCallback(
    (preview: SketchTransformPreview | null) => {
      previewStore?.set(preview);
      onPreviewChange?.(preview);
    },
    [previewStore, onPreviewChange],
  );

  const [previewDocument, setPreviewDocumentState] =
    useState<SketchDocument | null>(null);
  // T-150: Move / Resize / Rotate previews run once per animation frame with
  // the latest pointer position. Clearing the preview (every finish / cancel
  // / Escape / lost-capture path) first drops a pending frame, so no stale
  // preview can come back after the gesture ended.
  const [previewFrames] = useState(() => createPreviewFrameScheduler());
  useEffect(() => () => previewFrames.cancel(), [previewFrames]);
  const setPreviewDocument = (next: SketchDocument | null) => {
    if (next === null) previewFrames.cancel();
    setPreviewDocumentState(next);
    if (next === null) publishTransformPreview(null);
  };
  // Stage 40-E: panel font family / size preview (render only, no History).
  const textPreview = useSyncExternalStore(
    session.textPreview.subscribe,
    session.textPreview.get,
    () => null,
  );
  const renderDocument = withTextPropertyPreview(
    previewDocument ?? document,
    textPreview,
  );

  return {
    previewStore,
    publishTransformPreview,
    previewDocument,
    setPreviewDocument,
    previewFrames,
    textPreview,
    renderDocument,
  };
}

export type WorkspacePreview = ReturnType<typeof useWorkspacePreview>;
