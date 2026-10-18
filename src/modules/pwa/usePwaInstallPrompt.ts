"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  PWA_INSTALL_DISMISS_COOLDOWN_MS,
  PWA_INSTALL_DISMISS_KEY,
  PWA_INSTALL_NEVER_KEY,
  PWA_INSTALL_PROMPT_DELAY_MS,
} from "./pwaInstall.constants";
import {
  consumeDeferredInstallPrompt,
  getDeferredInstallPrompt,
  subscribePwaInstallStore,
  wasAppInstalledEventFired,
} from "./pwaInstall.store";
import type { PwaInstallPlatform } from "./pwaInstall.types";

const isClient = () => typeof window !== "undefined";

export function isPwaInstalled(): boolean {
  if (!isClient()) return false;
  if (wasAppInstalledEventFired()) return true;
  if (window.matchMedia("(display-mode: standalone)").matches) return true;
  if (window.matchMedia("(display-mode: fullscreen)").matches) return true;
  if (
    "standalone" in navigator &&
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  ) {
    return true;
  }
  return false;
}

function detectPlatform(): PwaInstallPlatform {
  if (!isClient()) return "unsupported";
  const ua = navigator.userAgent.toLowerCase();
  const isIos =
    /iphone|ipad|ipod/.test(ua) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  if (isIos) return "ios";
  return "chromium";
}

function wasPermanentlyDismissed(): boolean {
  if (!isClient()) return true;
  try {
    return localStorage.getItem(PWA_INSTALL_NEVER_KEY) === "1";
  } catch {
    return false;
  }
}

function wasDismissedRecently(): boolean {
  if (!isClient()) return true;
  if (wasPermanentlyDismissed()) return true;
  try {
    const raw = localStorage.getItem(PWA_INSTALL_DISMISS_KEY);
    if (!raw) return false;
    const dismissedAt = Number(raw);
    if (!Number.isFinite(dismissedAt)) return false;
    return Date.now() - dismissedAt < PWA_INSTALL_DISMISS_COOLDOWN_MS;
  } catch {
    return false;
  }
}

function markDismissed(permanent = false) {
  try {
    if (permanent) {
      localStorage.setItem(PWA_INSTALL_NEVER_KEY, "1");
      localStorage.removeItem(PWA_INSTALL_DISMISS_KEY);
      return;
    }
    localStorage.setItem(PWA_INSTALL_DISMISS_KEY, String(Date.now()));
  } catch {
    // ignore quota / private mode
  }
}

function clearDismissed() {
  try {
    localStorage.removeItem(PWA_INSTALL_DISMISS_KEY);
    localStorage.removeItem(PWA_INSTALL_NEVER_KEY);
  } catch {
    // ignore
  }
}

export function usePwaInstallPrompt() {
  const [isOpen, setIsOpen] = useState(false);
  const [canPrompt, setCanPrompt] = useState(false);
  const [platform, setPlatform] = useState<PwaInstallPlatform>("unsupported");
  const openedRef = useRef(false);

  useEffect(() => {
    if (isPwaInstalled() || wasDismissedRecently()) return;

    let delayPassed = false;

    const tryOpen = () => {
      if (openedRef.current || isPwaInstalled() || wasDismissedRecently()) {
        return;
      }

      const nextPlatform = detectPlatform();
      const hasChromiumPrompt = Boolean(getDeferredInstallPrompt());
      setCanPrompt(hasChromiumPrompt);

      // Wait for the delay; iOS has no native prompt event so open after delay.
      // Chromium opens once we have a deferred prompt and the delay has passed.
      if (!delayPassed) return;
      if (nextPlatform !== "ios" && !hasChromiumPrompt) return;

      openedRef.current = true;
      setPlatform(nextPlatform);
      setIsOpen(true);
    };

    const timer = window.setTimeout(() => {
      delayPassed = true;
      tryOpen();
    }, PWA_INSTALL_PROMPT_DELAY_MS);

    const unsubscribe = subscribePwaInstallStore(tryOpen);
    tryOpen();

    return () => {
      window.clearTimeout(timer);
      unsubscribe();
    };
  }, []);

  const dismiss = useCallback((permanent = false) => {
    markDismissed(permanent);
    setIsOpen(false);
  }, []);

  const install = useCallback(async () => {
    const deferred = consumeDeferredInstallPrompt();
    if (!deferred) return;

    await deferred.prompt();
    const choice = await deferred.userChoice;
    setCanPrompt(false);
    setIsOpen(false);

    if (choice.outcome === "dismissed") {
      markDismissed(false);
    } else {
      clearDismissed();
    }
  }, []);

  return {
    isOpen,
    platform,
    canPrompt,
    dismiss,
    install,
    setIsOpen: (open: boolean) => {
      if (!open) dismiss(false);
      else setIsOpen(true);
    },
  };
}
