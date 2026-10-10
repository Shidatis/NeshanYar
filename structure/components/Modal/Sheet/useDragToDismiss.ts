import { useEffect, useRef, type RefObject } from "react";

const DISMISS_DISTANCE = 120;
const DISMISS_VELOCITY = 0.5;
const VELOCITY_IDLE_MS = 100;

export function useDragToDismiss(
  ref: RefObject<HTMLElement | null>,
  onDismiss: () => void,
  enabled = true,
) {
  const onDismissRef = useRef(onDismiss);
  useEffect(() => {
    onDismissRef.current = onDismiss;
  });

  useEffect(() => {
    const el = ref.current;
    if (!el || !enabled) return;

    let startX = 0;
    let startY = 0;
    let lastY = 0;
    let lastTime = 0;
    let velocity = 0;
    let offset = 0;
    let tracking = false;
    let dragging = false;

    const isScrolledFromTop = (target: EventTarget | null) => {
      let node = target as HTMLElement | null;
      while (node && node !== el) {
        if (node.scrollTop > 0) return true;
        node = node.parentElement;
      }
      return el.scrollTop > 0;
    };

    const setOffset = (y: number) => {
      offset = y;
      el.style.transform = y ? `translateY(${y}px)` : "";
    };

    const onStart = (e: TouchEvent) => {
      if (e.touches.length !== 1) return;
      tracking = !isScrolledFromTop(e.target);
      dragging = false;
      startX = e.touches[0].clientX;
      startY = lastY = e.touches[0].clientY;
      lastTime = e.timeStamp;
      velocity = 0;
    };

    const onMove = (e: TouchEvent) => {
      if (!tracking) return;
      const { clientX, clientY } = e.touches[0];
      const dy = clientY - startY;

      if (!dragging) {
        if (dy <= 0 || Math.abs(clientX - startX) > dy) {
          tracking = false;
          return;
        }
        dragging = true;
        el.style.transition = "none";
        el.style.willChange = "transform";
      }

      e.preventDefault();
      const dt = e.timeStamp - lastTime;
      if (dt > 0) velocity = (clientY - lastY) / dt;
      lastY = clientY;
      lastTime = e.timeStamp;
      setOffset(Math.max(0, dy));
    };

    const onEnd = (e: TouchEvent) => {
      tracking = false;
      if (!dragging) return;
      dragging = false;
      el.style.willChange = "";

      if (e.timeStamp - lastTime > VELOCITY_IDLE_MS) velocity = 0;

      const distance = Math.min(DISMISS_DISTANCE, el.offsetHeight / 3);
      if (offset > distance || velocity > DISMISS_VELOCITY) {
        el.style.setProperty("--sheet-drag", `${offset}px`);
        onDismissRef.current();
        return;
      }

      el.style.transition = "transform 200ms ease-out";
      setOffset(0);
    };

    el.addEventListener("touchstart", onStart, { passive: true });
    el.addEventListener("touchmove", onMove, { passive: false });
    el.addEventListener("touchend", onEnd);
    el.addEventListener("touchcancel", onEnd);

    return () => {
      el.removeEventListener("touchstart", onStart);
      el.removeEventListener("touchmove", onMove);
      el.removeEventListener("touchend", onEnd);
      el.removeEventListener("touchcancel", onEnd);
    };
  }, [ref, enabled]);
}
