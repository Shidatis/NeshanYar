import { RefObject, useEffect, useRef, useState } from "react";

export function useScrollThreshold(
  containerRef: RefObject<HTMLElement | null>,
  threshold = 300,
) {
  const [isPassed, setIsPassed] = useState(false);

  const rafRef = useRef<number | null>(null);
  const lastValueRef = useRef(false);

  useEffect(() => {
    const el = containerRef.current;

    if (!el) return;

    const handleScroll = () => {
      if (rafRef.current) return;

      rafRef.current = requestAnimationFrame(() => {
        const nextValue = el.scrollTop > threshold;

        if (nextValue !== lastValueRef.current) {
          lastValueRef.current = nextValue;
          setIsPassed(nextValue);
        }

        rafRef.current = null;
      });
    };

    handleScroll();

    el.addEventListener("scroll", handleScroll, { passive: true });

    return () => {
      el.removeEventListener("scroll", handleScroll);

      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, [containerRef, threshold]);

  return isPassed;
}

export function useWindowScrollThreshold(threshold = 120) {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setShow(window.scrollY > threshold);
    };

    handleScroll();

    window.addEventListener("scroll", handleScroll, {
      passive: true,
    });

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, [threshold]);

  return show;
}
