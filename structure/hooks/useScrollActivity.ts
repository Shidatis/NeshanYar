"use client";

import { useEffect } from "react";

const IDLE_DELAY = 800;

// Chromium styles the viewport scrollbar from <body> before <html>, so
// data-scrolling for the page scrollbar has to live on <body>.
function getScrollbarStyleSource(el: Element) {
  return el === document.documentElement ? (document.body ?? el) : el;
}

function isOverScrollbar(el: Element, x: number, y: number) {
  const root = document.documentElement;

  if (el === root) {
    // Viewport scrollbars sit outside the client area; checking both sides
    // covers browsers that place them on the left for RTL documents.
    return (
      x < 0 || x >= root.clientWidth || y < 0 || y >= root.clientHeight
    );
  }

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
      if (el.getAttribute("data-scrolling") !== "true") {
        el.setAttribute("data-scrolling", "true");
      }
    };

    const scheduleHide = (el: Element) => {
      window.clearTimeout(timers.get(el));
      timers.set(
        el,
        window.setTimeout(() => {
          if (el !== hoveredScrollbarOwner) {
            el.setAttribute("data-scrolling", "false");
          }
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

      const styleSource = getScrollbarStyleSource(el);
      show(styleSource);
      scheduleHide(styleSource);
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const target = event.target;
      if (!(target instanceof Element)) return;

      setHoveredScrollbarOwner(
        isOverScrollbar(target, event.clientX, event.clientY)
          ? getScrollbarStyleSource(target)
          : null,
      );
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
