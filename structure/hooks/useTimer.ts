import { useEffect, useMemo, useRef, useState } from "react";

type UseTimerParams = {
  initialMs: number;
  autoStart?: boolean;
  tickEveryMs?: number;
  onExpire?: () => void;
};

type UseTimerReturn = {
  timeLeftMs: number;
  timeLeftDisplay: string;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isExpired: boolean;
  start: () => void;
  stop: () => void;
  reset: (newMs?: number) => void;
};

export const useTimer = ({
  initialMs,
  autoStart = false,
  tickEveryMs = 1000,
  onExpire,
}: UseTimerParams): UseTimerReturn => {
  const [timeLeftMs, setTimeLeftMs] = useState(initialMs);
  const [isRunning, setIsRunning] = useState(autoStart && initialMs > 0);

  const intervalRef = useRef<number | null>(null);

  const isExpired = timeLeftMs <= 0;

  const start = () => {
    if (isRunning) return;

    if (timeLeftMs <= 0) {
      setTimeLeftMs(initialMs);
    }

    setIsRunning(true);
  };

  const stop = () => {
    setIsRunning(false);
  };

  const reset = (newMs?: number) => {
    setTimeLeftMs(typeof newMs === "number" ? newMs : initialMs);

    setIsRunning(false);
  };

  useEffect(() => {
    if (!isRunning) {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }

      return;
    }

    intervalRef.current = window.setInterval(() => {
      setTimeLeftMs((prev) => {
        const next = prev - tickEveryMs;

        return next <= 0 ? 0 : next;
      });
    }, tickEveryMs);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [isRunning, tickEveryMs]);

  useEffect(() => {
    if (isExpired) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setIsRunning(false);
      onExpire?.();
    }
  }, [isExpired, onExpire]);

  useEffect(() => {
    if (autoStart && initialMs > 0) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setIsRunning(true);
    }
  }, [autoStart, initialMs]);

  const timeParts = useMemo(() => {
    const totalSeconds = Math.max(0, Math.floor(timeLeftMs / 1000));

    const days = Math.floor(totalSeconds / (24 * 60 * 60));

    const hours = Math.floor((totalSeconds % (24 * 60 * 60)) / (60 * 60));

    const minutes = Math.floor((totalSeconds % (60 * 60)) / 60);

    const seconds = totalSeconds % 60;

    return {
      days,
      hours,
      minutes,
      seconds,
    };
  }, [timeLeftMs]);

  const timeLeftDisplay = useMemo(() => {
    const { days, hours, minutes, seconds } = timeParts;

    return [
      String(days).padStart(2, "0"),
      String(hours).padStart(2, "0"),
      String(minutes).padStart(2, "0"),
      String(seconds).padStart(2, "0"),
    ].join(":");
  }, [timeParts]);

  return {
    timeLeftMs,
    timeLeftDisplay,

    days: timeParts.days,
    hours: timeParts.hours,
    minutes: timeParts.minutes,
    seconds: timeParts.seconds,

    isExpired,

    start,
    stop,
    reset,
  };
};
