"use client";

import { useLayoutEffect } from "react";

/**
 * Reveal-on-enter for the home page. Every direct child of a `[data-reveal]` group gets
 * `data-revealed` when it scrolls into view (CSS in globals.css plays a time-based animation).
 * Once an item is fully off screen the state is cleared, so it animates again next time;
 * `data-reveal-dir="down"` marks items coming back in from the top (they arrive from above).
 * Items already on screen at load are marked "instant" (no animation, no flash);
 * with reduced motion or no IntersectionObserver nothing is hidden at all.
 */
const READY_CLASS = "reveal-ready";
const STAGGER_MS = 110;
const MAX_STAGGER_STEPS = 5;

const setDirection = (el: HTMLElement, fromTop: boolean) => {
  if (fromTop) el.dataset.revealDir = "down";
  else delete el.dataset.revealDir;
};

const RevealObserver = () => {
  useLayoutEffect(() => {
    if (
      !("IntersectionObserver" in window) ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const items = Array.from(
      document.querySelectorAll<HTMLElement>("[data-reveal] > *"),
    );
    const viewportHeight = window.innerHeight;
    items.forEach((el) => {
      const { top, bottom } = el.getBoundingClientRect();
      if (top < viewportHeight && bottom > 0) el.dataset.revealed = "instant";
      else setDirection(el, bottom <= 0);
    });

    const root = document.documentElement;
    root.classList.add(READY_CLASS);

    // Plays the reveal once an item is properly inside the viewport.
    const revealObserver = new IntersectionObserver(
      (entries) => {
        let step = 0;
        for (const entry of entries) {
          const el = entry.target as HTMLElement;
          if (!entry.isIntersecting || el.dataset.revealed) continue;
          const delay = Math.min(step, MAX_STAGGER_STEPS) * STAGGER_MS;
          setDirection(el, entry.boundingClientRect.top < 0);
          el.style.setProperty("--reveal-delay", `${delay}ms`);
          el.dataset.revealed = "true";
          step += 1;
        }
      },
      { threshold: 0.15, rootMargin: "0px 0px -10% 0px" },
    );

    // Resets an item only when it is completely off screen, so the reset is never seen.
    const resetObserver = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) continue;
        const el = entry.target as HTMLElement;
        delete el.dataset.revealed;
        setDirection(el, entry.boundingClientRect.top < 0);
      }
    });

    items.forEach((el) => {
      revealObserver.observe(el);
      resetObserver.observe(el);
    });

    return () => {
      revealObserver.disconnect();
      resetObserver.disconnect();
      root.classList.remove(READY_CLASS);
    };
  }, []);

  return null;
};

export default RevealObserver;