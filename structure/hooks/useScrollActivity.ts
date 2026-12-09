"use client";

import { useEffect } from "react";

const IDLE_DELAY = 800;
const OVERLAY_SCROLLBAR_HOVER_SIZE = 12;

// The viewport scrollbar is styled from <body> in Chromium but from <html> in
// Firefox, so the page scrollbar state has to be mirrored on both.
function getScrollbarStyleSources(el: Element) {
  if (el === document.documentElement && document.body) {
    return [el, document.body];
  }
  return [el];
}

function setScrolling(el: Element, value: "true" | "false") {
  for (const source of getScrollbarStyleSources(el)) {
    if (source.getAttribute("data-scrolling") !== value) {
      source.setAttribute("data-scrolling", value);
    }
  }
}

function isOverViewportScrollbar(x: number, y: number) {
  const root = document.documentElement;

  // Classic viewport scrollbars sit outside the client area; checking both
  // sides covers browsers that place them on the left for RTL documents.
  if (x < 0 || x >= root.clientWidth || y < 0 || y >= root.clientHeight) {
    return true;
  }

  // Overlay scrollbars (e.g. Firefox on Windows 11) take no layout space and
  // are drawn over the content edge.
  const hasOverlayVertical =
    window.innerWidth === root.clientWidth &&
    root.scrollHeight > root.clientHeight;
  const hasOverlayHorizontal =
    window.innerHeight === root.clientHeight &&
    root.scrollWidth > root.clientWidth;
  return (
    (hasOverlayVertical &&
      x >= root.clientWidth - OVERLAY_SCROLLBAR_HOVER_SIZE) ||
    (hasOverlayHorizontal &&
      y >= root.clientHeight - OVERLAY_SCROLLBAR_HOVER_SIZE)
  );
}

function isOverElementScrollbar(el: Element, x: number, y: number) {
  const rect = el.getBoundingClientRect();
  const clientLeft = rect.left + el.clientLeft;
  const clientTop = rect.top + el.clientTop;
  const insideClientArea =
    x >= clientLeft &&
    x < clientLeft + el.clientWidth &&
    y >= clientTop &&
    y < clientTop + el.clientHeight;
  if (insideClientArea) return false;

  const style = getComputedStyle(el);
  const borderLeft = parseFloat(style.borderLeftWidth);
  const borderRight = parseFloat(style.borderRightWidth);
  const borderTop = parseFloat(style.borderTopWidth);
  const borderBottom = parseFloat(style.borderBottomWidth);

  const insidePaddingBox =
    x >= rect.left + borderLeft &&
    x < rect.right - borderRight &&
    y >= rect.top + borderTop &&
    y < rect.bottom - borderBottom;
  return insidePaddingBox;
}

export function useScrollActivity() {
  useEffect(() => {
    if (!window.matchMedia("(hover: hover)").matches) return;

    const timers = new WeakMap<Element, number>();
    let hoveredScrollbarOwner: Element | null = null;

    const show = (el: Element) => {
      window.clearTimeout(timers.get(el));
      setScrolling(el, "true");
    };

    const scheduleHide = (el: Element) => {
      window.clearTimeout(timers.get(el));
      timers.set(
        el,
        window.setTimeout(() => {
          if (el !== hoveredScrollbarOwner) setScrolling(el, "false");
        }, IDLE_DELAY),
      );
    };

    const setHoveredScrollbarOwner = (el: Element | null) => {
      if (el === hoveredScrollbarOwner) return;
      const previous = hoveredScrollbarOwner;
      hoveredScrollbarOwner = el;
      if (previous) scheduleHide(previous);
      if (el) show(el);
    };

    const onScroll = (event: Event) => {
      const el =
        event.target === document
          ? document.documentElement
          : (event.target as Element);
      if (!(el instanceof Element)) return;

      show(el);
      scheduleHide(el);
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const { clientX: x, clientY: y, target } = event;
      const root = document.documentElement;

      if (isOverViewportScrollbar(x, y)) {
        setHoveredScrollbarOwner(root);
      } else if (
        target instanceof Element &&
        target !== root &&
        isOverElementScrollbar(target, x, y)
      ) {
        setHoveredScrollbarOwner(target);
      } else {
        setHoveredScrollbarOwner(null);
      }
    };

    const onPointerLeave = () => setHoveredScrollbarOwner(null);

    document.addEventListener("scroll", onScroll, {
      capture: true,
      passive: true,
    });
    document.addEventListener("pointermove", onPointerMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onPointerLeave);
    return () => {
      document.removeEventListener("scroll", onScroll, { capture: true });
      document.removeEventListener("pointermove", onPointerMove);
      document.documentElement.removeEventListener(
        "pointerleave",
        onPointerLeave,
      );
    };
  }, []);
}
