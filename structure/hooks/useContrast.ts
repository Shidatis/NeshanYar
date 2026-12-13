"use client";

import { useSyncExternalStore } from "react";
import {
  CONTRAST_KEY,
  DEFAULT_CONTRAST,
  parseContrast,
  type ContrastId,
} from "st/constants/contrast";

function readContrastAttr(): ContrastId {
  return parseContrast(document.documentElement.getAttribute("data-contrast"));
}

export function applyContrast(contrast: ContrastId) {
  const next = parseContrast(contrast);
  document.documentElement.setAttribute("data-contrast", next);
  localStorage.setItem(CONTRAST_KEY, next);
  document.cookie = `${CONTRAST_KEY}=${next};path=/;max-age=31536000;SameSite=Lax`;
}

export function clearContrastDom() {
  document.documentElement.removeAttribute("data-contrast");
}

function subscribeToContrast(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-contrast"],
  });
  return () => observer.disconnect();
}

export function useContrast(initialContrast: ContrastId = DEFAULT_CONTRAST) {
  return useSyncExternalStore(
    subscribeToContrast,
    readContrastAttr,
    () => initialContrast,
  );
}
