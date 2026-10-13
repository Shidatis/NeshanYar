"use client";

import { useEffect } from "react";

const IDLE_DELAY = 800;

export function useScrollActivity() {
  useEffect(() => {
    if (!window.matchMedia("(hover: hover)").matches) return;

    const timers = new WeakMap<Element, number>();

    const onScroll = (event: Event) => {
      const el =
        event.target === document
          ? document.documentElement
          : (event.target as Element);
      if (!(el instanceof Element)) return;

      if (el.getAttribute("data-scrolling") !== "true") {
        el.setAttribute("data-scrolling", "true");
      }
      window.clearTimeout(timers.get(el));
      timers.set(
        el,
        window.setTimeout(
          () => el.setAttribute("data-scrolling", "false"),
          IDLE_DELAY,
        ),
      );
    };

    document.addEventListener("scroll", onScroll, {
      capture: true,
      passive: true,
    });
    return () =>
      document.removeEventListener("scroll", onScroll, { capture: true });
  }, []);
}
