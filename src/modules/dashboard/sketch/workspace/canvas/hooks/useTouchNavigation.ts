import {
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";
import type { ViewportState } from "../../../application/viewport/viewport";
import { createPreviewFrameScheduler } from "../../previewFrameScheduler";
import { createTouchNavigation } from "../controllers/touchNavigation";
import { releaseCaptureSafely } from "../controllers/gesturePointerRouting";

export function useTouchNavigation({
  viewport,
  setViewport,
  cancelEditing,
  activeToolId,
}: {
  viewport: Readonly<ViewportState>;
  setViewport?: (viewport: ViewportState) => void;
  cancelEditing: () => void;
  activeToolId: string;
}) {
  const [navigation] = useState(createTouchNavigation);
  const [viewportFrames] = useState(() => createPreviewFrameScheduler());
  const origin = useRef({ left: 0, top: 0 });
  const svgRef = useRef<SVGSVGElement | null>(null);
  const reset = () => {
    viewportFrames.cancel();
    const ids = navigation.ids();
    navigation.reset();
    for (const id of ids) releaseCaptureSafely(svgRef.current, id);
  };
  useEffect(() => {
    const clear = () => {
      viewportFrames.cancel();
      const ids = navigation.ids();
      navigation.reset();
      for (const id of ids) releaseCaptureSafely(svgRef.current, id);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape" && navigation.isActive()) clear();
    };
    window.addEventListener("blur", clear);
    window.addEventListener("keydown", escape);
    return () => {
      clear();
      window.removeEventListener("blur", clear);
      window.removeEventListener("keydown", escape);
    };
  }, [navigation, viewportFrames, activeToolId]);
  const point = (event: ReactPointerEvent<SVGSVGElement>) => {
    const rect = origin.current;
    return { x: event.clientX - rect.left, y: event.clientY - rect.top };
  };
  const stop = (event: ReactPointerEvent<SVGSVGElement>) => {
    event.preventDefault();
    event.stopPropagation();
  };
  const end = (event: ReactPointerEvent<SVGSVGElement>) => {
    if (event.pointerType !== "touch") return;
    if (navigation.isActive()) {
      stop(event);
      viewportFrames.flush();
    }
    navigation.up(event.pointerId);
    // Single-finger editing releases its own capture in the bubble handler.
  };
  return {
    isActive: navigation.isActive,
    reset,
    handlers: {
      onPointerDownCapture(event: ReactPointerEvent<SVGSVGElement>) {
        if (event.pointerType !== "touch" || !setViewport) return;
        // Preserve the native caret and selection handles in the text editor.
        if (typeof Element !== "undefined" && event.target instanceof Element && event.target.closest("[data-sketch-text-editor]")) return;
        if (navigation.ids().length === 0) {
          const { left, top } = event.currentTarget.getBoundingClientRect();
          origin.current = { left, top };
        }
        svgRef.current = event.currentTarget;
        if (navigation.down(event.pointerId, point(event))) {
          cancelEditing();
          navigation.begin(viewport);
        }
        if (navigation.isActive()) stop(event);
        try {
          // Re-capture the first finger after cancelling its edit gesture.
          for (const id of navigation.ids())
            event.currentTarget.setPointerCapture(id);
        } catch {
          reset();
        }
      },
      onPointerMoveCapture(event: ReactPointerEvent<SVGSVGElement>) {
        if (event.pointerType !== "touch") return;
        const next = navigation.move(event.pointerId, point(event));
        if (navigation.isActive()) stop(event);
        if (next) viewportFrames.schedule(() => setViewport?.(next));
      },
      onPointerUpCapture: end,
      onPointerCancelCapture: end,
      onLostPointerCaptureCapture(event: ReactPointerEvent<SVGSVGElement>) {
        if (
          event.pointerType !== "touch" ||
          event.currentTarget.hasPointerCapture(event.pointerId)
        )
          return;
        if (navigation.isActive()) {
          stop(event);
          viewportFrames.flush();
        }
        navigation.up(event.pointerId);
      },
    },
  };
}
