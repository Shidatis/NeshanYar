import type { BeforeInstallPromptEvent } from "./pwaInstall.types";

let deferredPrompt: BeforeInstallPromptEvent | null = null;
let appInstalled = false;
let captureInitialized = false;
const listeners = new Set<() => void>();

function notify() {
  listeners.forEach((listener) => listener());
}

function onBeforeInstallPrompt(event: Event) {
  event.preventDefault();
  deferredPrompt = event as BeforeInstallPromptEvent;
  notify();
}

function onAppInstalled() {
  deferredPrompt = null;
  appInstalled = true;
  notify();
}

/** Capture the install event as early as possible (before React mounts). */
export function initPwaInstallCapture() {
  if (typeof window === "undefined" || captureInitialized) return;
  captureInitialized = true;
  window.addEventListener("beforeinstallprompt", onBeforeInstallPrompt);
  window.addEventListener("appinstalled", onAppInstalled);
}

export function getDeferredInstallPrompt() {
  return deferredPrompt;
}

export function consumeDeferredInstallPrompt() {
  const prompt = deferredPrompt;
  deferredPrompt = null;
  notify();
  return prompt;
}

export function wasAppInstalledEventFired() {
  return appInstalled;
}

export function subscribePwaInstallStore(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
