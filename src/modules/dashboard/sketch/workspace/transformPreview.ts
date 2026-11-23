import { createContext } from "react";
import type { SketchDocument } from "../domain/documents";

export type SketchTransformPreview = {
  document: SketchDocument;
  /** Positive = counterclockwise, relative to the start of the drag. */
  rotationDeltaDegrees: number;
};

/** View-only channel. Preview never enters DocumentStore or History.
 * Only small live property fields subscribe; the page and static panels don't.
 */
export function createTransformPreviewStore() {
  let value: SketchTransformPreview | null = null;
  const listeners = new Set<() => void>();
  return {
    getSnapshot: () => value,
    subscribe: (listener: () => void) => {
      listeners.add(listener);
      return () => { listeners.delete(listener); };
    },
    set: (next: SketchTransformPreview | null) => {
      if (value === next || (value?.document === next?.document &&
        value?.rotationDeltaDegrees === next?.rotationDeltaDegrees)) return;
      value = next;
      for (const listener of listeners) listener();
    },
  };
}

export const TransformPreviewContext = createContext<ReturnType<typeof createTransformPreviewStore> | null>(null);
export const noopPreviewSubscribe = () => () => {};
