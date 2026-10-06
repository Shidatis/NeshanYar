"use client";

import {
  useEffect,
  useRef,
  type ComponentPropsWithoutRef,
  type ReactNode,
  type RefObject,
} from "react";
import { cn } from "st/utils/utils";

const EDGE_PX = 72;
const MAX_SPEED = 18;

/**
 * Positive scrollLeft that moves the view toward the right side of the screen.
 * RTL browsers disagree on the sign of scrollLeft, so probe once.
 */
function towardRightMultiplier(el: HTMLElement) {
  const cached = el.dataset.scrollTowardRight;
  if (cached) return Number(cached);
  const child = el.firstElementChild as HTMLElement | null;
  if (!child) return 1;
  const before = child.getBoundingClientRect().left;
  const start = el.scrollLeft;
  el.scrollLeft = start + 4;
  const after = child.getBoundingClientRect().left;
  el.scrollLeft = start;
  const sign = after < before ? 1 : after > before ? -1 : 1;
  el.dataset.scrollTowardRight = String(sign);
  return sign;
}

function useBoardEdgeScroll(ref: RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    let clientX = 0;
    let dragging = false;
    let frame = 0;

    const tick = () => {
      frame = 0;
      if (!dragging) return;
      const rect = el.getBoundingClientRect();
      let speed = 0;
      if (clientX < rect.left + EDGE_PX) {
        const ratio = Math.min(1, (rect.left + EDGE_PX - clientX) / EDGE_PX);
        speed = -MAX_SPEED * ratio;
      } else if (clientX > rect.right - EDGE_PX) {
        const ratio = Math.min(1, (clientX - (rect.right - EDGE_PX)) / EDGE_PX);
        speed = MAX_SPEED * ratio;
      }
      if (speed === 0) return;
      el.scrollLeft += speed * towardRightMultiplier(el);
      frame = requestAnimationFrame(tick);
    };

    const onDragOver = (event: DragEvent) => {
      const rect = el.getBoundingClientRect();
      const insideY = event.clientY >= rect.top && event.clientY <= rect.bottom;
      if (!insideY) return;
      dragging = true;
      clientX = event.clientX;
      if (!frame) frame = requestAnimationFrame(tick);
    };

    const stop = () => {
      dragging = false;
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
    };

    document.addEventListener("dragover", onDragOver);
    document.addEventListener("dragend", stop);
    document.addEventListener("drop", stop);
    return () => {
      stop();
      document.removeEventListener("dragover", onDragOver);
      document.removeEventListener("dragend", stop);
      document.removeEventListener("drop", stop);
    };
  }, [ref]);
}

export type BoardProps = {
  children: ReactNode;
  className?: string;
  "aria-label"?: string;
} & Omit<ComponentPropsWithoutRef<"div">, "children" | "className">;

export default function Board({
  children,
  className,
  "aria-label": ariaLabel = "Board",
  ...rest
}: BoardProps) {
  const ref = useRef<HTMLDivElement>(null);
  useBoardEdgeScroll(ref);

  return (
    <div
      ref={ref}
      role="region"
      aria-label={ariaLabel}
      className={cn(
        "flex w-full min-w-0 max-w-full flex-row items-stretch gap-16x overflow-x-auto",
        className,
      )}
      {...rest}
    >
      {children}
    </div>
  );
}
