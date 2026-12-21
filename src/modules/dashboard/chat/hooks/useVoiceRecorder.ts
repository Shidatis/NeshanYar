"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  MAX_VOICE_SECONDS,
  MIN_VOICE_SECONDS,
  extensionForMime,
  pickRecorderMimeType,
} from "../utils/voice";

export type RecorderState = "idle" | "requesting" | "recording";

export type VoiceRecording = {
  file: File;
  /** ثانیه */
  duration: number;
};

export type VoiceRecorderError =
  "unsupported" | "denied" | "no-device" | "failed";

type Options = {
  maxSeconds?: number;
  /** وقتی به سقف زمان رسید؛ معمولاً همان‌جا ویس ارسال می‌شود. */
  onMaxReached?: () => void;
  onError?: (error: VoiceRecorderError) => void;
};

export const useVoiceRecorder = ({
  maxSeconds = MAX_VOICE_SECONDS,
  onMaxReached,
  onError,
}: Options = {}) => {
  const [state, setState] = useState<RecorderState>("idle");
  const [seconds, setSeconds] = useState(0);

  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const startedAtRef = useRef(0);
  const timerRef = useRef<number | null>(null);
  const cancelledRef = useRef(false);
  const onMaxRef = useRef(onMaxReached);
  const onErrorRef = useRef(onError);

  useEffect(() => {
    onMaxRef.current = onMaxReached;
    onErrorRef.current = onError;
  }, [onMaxReached, onError]);

  const clearTimer = () => {
    if (timerRef.current != null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  const releaseStream = () => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
  };

  const reset = () => {
    clearTimer();
    releaseStream();
    recorderRef.current = null;
    chunksRef.current = [];
    setSeconds(0);
    setState("idle");
  };

  const start = useCallback(async () => {
    if (recorderRef.current || state !== "idle") return;
    if (
      typeof navigator === "undefined" ||
      !navigator.mediaDevices?.getUserMedia ||
      typeof MediaRecorder === "undefined"
    ) {
      onErrorRef.current?.("unsupported");
      return;
    }

    setState("requesting");
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch (err) {
      setState("idle");
      const name = (err as DOMException)?.name;
      onErrorRef.current?.(
        name === "NotAllowedError" || name === "SecurityError"
          ? "denied"
          : name === "NotFoundError" || name === "OverconstrainedError"
            ? "no-device"
            : "failed",
      );
      return;
    }

    try {
      const mimeType = pickRecorderMimeType();
      const recorder = new MediaRecorder(
        stream,
        mimeType ? { mimeType } : undefined,
      );
      streamRef.current = stream;
      recorderRef.current = recorder;
      chunksRef.current = [];
      cancelledRef.current = false;

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) chunksRef.current.push(event.data);
      };

      recorder.start();
      startedAtRef.current = performance.now();
      setSeconds(0);
      setState("recording");

      timerRef.current = window.setInterval(() => {
        const elapsed = (performance.now() - startedAtRef.current) / 1000;
        setSeconds(Math.floor(elapsed));
        if (elapsed >= maxSeconds) {
          clearTimer();
          onMaxRef.current?.();
        }
      }, 250);
    } catch {
      stream.getTracks().forEach((track) => track.stop());
      reset();
      onErrorRef.current?.("failed");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state, maxSeconds]);

  /** ضبط را تمام می‌کند. اگر کوتاه‌تر از حداقل بود null برمی‌گرداند. */
  const stop = useCallback((): Promise<VoiceRecording | null> => {
    const recorder = recorderRef.current;
    if (!recorder || recorder.state === "inactive") {
      reset();
      return Promise.resolve(null);
    }
    const duration = (performance.now() - startedAtRef.current) / 1000;
    clearTimer();

    return new Promise((resolve) => {
      recorder.onstop = () => {
        const type =
          recorder.mimeType || pickRecorderMimeType() || "audio/webm";
        const blob = new Blob(chunksRef.current, { type });
        const tooShort = cancelledRef.current || duration < MIN_VOICE_SECONDS;
        reset();
        if (tooShort || blob.size === 0) {
          resolve(null);
          return;
        }
        const file = new File(
          [blob],
          `voice-${Date.now()}.${extensionForMime(type)}`,
          { type },
        );
        resolve({ file, duration: Math.round(duration) });
      };
      recorder.stop();
    });
  }, []);

  const cancel = useCallback(() => {
    const recorder = recorderRef.current;
    cancelledRef.current = true;
    if (recorder && recorder.state !== "inactive") {
      recorder.onstop = () => reset();
      recorder.stop();
    } else {
      reset();
    }
  }, []);

  // خروج از صفحه وسط ضبط: میکروفون باید آزاد شود.
  useEffect(
    () => () => {
      clearTimer();
      const recorder = recorderRef.current;
      if (recorder && recorder.state !== "inactive") {
        recorder.onstop = null;
        recorder.stop();
      }
      releaseStream();
    },
    [],
  );

  return { state, seconds, start, stop, cancel };
};
