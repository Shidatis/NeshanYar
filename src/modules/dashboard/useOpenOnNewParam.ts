"use client";

import { useEffect, useRef, type RefObject } from "react";
import type { ModalRef } from "st/hooks/ModalRef/types";

const MAX_WAIT_MS = 10_000;

/**
 * Opens a modal when the page is reached with `?new=1` (PWA shortcuts), then drops the
 * param from the URL. Waits until every given modal ref is attached, because lazy
 * (next/dynamic) modals keep useModalRef's no-op placeholder until their chunk loads.
 */
export function useOpenOnNewParam(
  open: () => void,
  refs: RefObject<ModalRef>[],
) {
  const openRef = useRef(open);
  // Snapshot during the first render, before children attach their handles.
  // eslint-disable-next-line react-hooks/refs
  const placeholders = useRef(refs.map((ref) => ref.current));

  useEffect(() => {
    openRef.current = open;
  });

  // Read once: survives StrictMode's effect re-run after the param is stripped.
  const pending = useRef<boolean | null>(null);

  useEffect(() => {
    if (pending.current === null) {
      const url = new URL(window.location.href);
      pending.current = url.searchParams.get("new") === "1";
      if (pending.current) {
        url.searchParams.delete("new");
        window.history.replaceState(
          window.history.state,
          "",
          `${url.pathname}${url.search}${url.hash}`,
        );
      }
    }
    if (!pending.current) return;

    const startedAt = performance.now();
    let frame = 0;
    const tryOpen = () => {
      const ready = refs.every(
        (ref, i) => ref.current !== placeholders.current[i],
      );
      if (ready) {
        pending.current = false;
        return openRef.current();
      }
      if (performance.now() - startedAt < MAX_WAIT_MS) {
        frame = requestAnimationFrame(tryOpen);
      }
    };
    tryOpen();
    return () => cancelAnimationFrame(frame);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
