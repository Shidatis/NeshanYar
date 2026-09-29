import { useEffect, useState } from "react";
import { Breakpoint } from "../types/Table.types";

const SKELETON_DELAY_MS = 180;

/** Skeleton only after loading has lasted past a short delay. Fast empty responses skip it. */
export function useDeferredLoading(isLoading?: boolean, delay = SKELETON_DELAY_MS) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!isLoading) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setReady(false);
      return;
    }
    const timer = window.setTimeout(() => setReady(true), delay);
    return () => window.clearTimeout(timer);
  }, [isLoading, delay]);

  return !!isLoading && ready;
}

export function useBreakpoint(): Breakpoint {
  const get = () => {
    if (typeof window === "undefined") return "md";
    const w = window.innerWidth;
    if (w < 640) return "xs";
    if (w < 768) return "sm";
    if (w < 1024) return "md";
    if (w < 1280) return "lg";
    if (w < 1536) return "xl";
    return "2xl";
  };

  const [bp, setBp] = useState<Breakpoint>(get);

  useEffect(() => {
    const onResize = () => setBp(get());
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  return bp;
}
