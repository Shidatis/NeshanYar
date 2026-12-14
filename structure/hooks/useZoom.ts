"use client";

import { useSyncExternalStore } from "react";
import {
  DEFAULT_ZOOM,
  ZOOM_KEY,
  parseZoom,
  zoomToCssFactor,
  type ZoomPercent,
} from "st/constants/zoom";

function readZoomAttr(): ZoomPercent {
  return parseZoom(document.documentElement.getAttribute("data-zoom"));
}

export function applyZoom(zoom: ZoomPercent) {
  const next = parseZoom(String(zoom));
  document.documentElement.setAttribute("data-zoom", String(next));
  document.documentElement.style.setProperty(
    "--ui-zoom",
    zoomToCssFactor(next),
  );
  localStorage.setItem(ZOOM_KEY, String(next));
  document.cookie = `${ZOOM_KEY}=${next};path=/;max-age=31536000;SameSite=Lax`;
}

export function clearZoomDom() {
  document.documentElement.removeAttribute("data-zoom");
  document.documentElement.style.removeProperty("--ui-zoom");
}

function subscribeToZoom(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-zoom"],
  });
  return () => observer.disconnect();
}

export function useZoom(initialZoom: ZoomPercent = DEFAULT_ZOOM) {
  return useSyncExternalStore(subscribeToZoom, readZoomAttr, () => initialZoom);
}
