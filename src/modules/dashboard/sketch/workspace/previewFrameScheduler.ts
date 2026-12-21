/**
 * T-150: one gesture preview per animation frame.
 *
 * Pointer moves only replace the pending job (the latest position wins);
 * the job runs once in the next frame. Finish / cancel paths call cancel()
 * BEFORE they clear the preview, so a pending frame can never bring a stale
 * preview back. Pure (no React, no stores); the frame API is injectable.
 */
export interface PreviewFrameScheduler {
  /** Replace the pending job; request a frame only if none is pending. */
  schedule(job: () => void): void;
  /** Drop the pending job (no-op when nothing is pending). */
  cancel(): void;
  /** Run the pending job now (synchronously) and clear it. */
  flush(): void;
  isPending(): boolean;
}

type FrameApi = {
  request: (callback: () => void) => number;
  cancel: (handle: number) => void;
};

function defaultFrameApi(): FrameApi {
  if (typeof requestAnimationFrame === "function") {
    return {
      request: (callback) => requestAnimationFrame(() => callback()),
      cancel: (handle) => cancelAnimationFrame(handle),
    };
  }
  return {
    request: (callback) => setTimeout(callback, 16) as unknown as number,
    cancel: (handle) => clearTimeout(handle),
  };
}

export function createPreviewFrameScheduler(
  frames: FrameApi = defaultFrameApi(),
): PreviewFrameScheduler {
  let job: (() => void) | null = null;
  let handle: number | null = null;

  const run = () => {
    handle = null;
    const current = job;
    job = null;
    current?.();
  };

  return {
    schedule(next) {
      job = next;
      if (handle === null) handle = frames.request(run);
    },
    cancel() {
      job = null;
      if (handle !== null) {
        frames.cancel(handle);
        handle = null;
      }
    },
    flush() {
      if (handle !== null) {
        frames.cancel(handle);
        handle = null;
      }
      const current = job;
      job = null;
      current?.();
    },
    isPending: () => job !== null,
  };
}
