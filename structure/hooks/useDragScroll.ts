import { useRef, useEffect } from "react";

export function useDragScroll(threshold = 5) {
  const ref = useRef<HTMLDivElement>(null);
  const isDown = useRef(false);
  const moved = useRef(false);
  const startX = useRef(0);
  const scrollLeft = useRef(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const onPointerDown = (e: PointerEvent) => {
      isDown.current = true;
      moved.current = false;
      startX.current = e.clientX;
      scrollLeft.current = el.scrollLeft;

      el.setPointerCapture(e.pointerId);
      el.style.cursor = "grabbing";
      el.style.userSelect = "none";
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!isDown.current) return;

      const dx = e.clientX - startX.current;
      if (!moved.current && Math.abs(dx) < threshold) return;

      moved.current = true;
      el.scrollLeft = scrollLeft.current - dx;

      // غیرفعال کردن pointer-events روی Tab ها هنگام drag
      el.querySelectorAll("[role='tab']").forEach((tab) => {
        (tab as HTMLElement).style.pointerEvents = "none";
      });
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!el) return;
      isDown.current = false;
      el.releasePointerCapture(e.pointerId);
      el.style.cursor = "grab";
      el.style.removeProperty("user-select");

      el.querySelectorAll("[role='tab']").forEach((tab) => {
        (tab as HTMLElement).style.pointerEvents = "auto";
      });

      if (moved.current) {
        e.stopPropagation();
        e.preventDefault();
      }
    };

    el.addEventListener("pointerdown", onPointerDown, { capture: true });
    el.addEventListener("pointermove", onPointerMove, { capture: true });
    el.addEventListener("pointerup", onPointerUp, { capture: true });
    el.addEventListener("pointerleave", onPointerUp, { capture: true });

    return () => {
      el.removeEventListener("pointerdown", onPointerDown, { capture: true });
      el.removeEventListener("pointermove", onPointerMove, { capture: true });
      el.removeEventListener("pointerup", onPointerUp, { capture: true });
      el.removeEventListener("pointerleave", onPointerUp, { capture: true });
    };
  }, [threshold]);

  return ref;
}
