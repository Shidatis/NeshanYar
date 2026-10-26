"use client";

import { useEffect, useRef, useState } from "react";
import { IconAltArrowUp } from "icons";
import Button from "st/components/Button";

const M = "duration-200 ease-out motion-reduce:transition-none";

/** Shows after ~one viewport of scroll (sentinel at 100svh, no scroll listener) */
const BackToTop = () => {
  const sentinelRef = useRef<HTMLSpanElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;

    const observer = new IntersectionObserver(([entry]) => {
      if (entry) setVisible(entry.boundingClientRect.top < 0);
    });
    observer.observe(sentinel);

    return () => observer.disconnect();
  }, []);

  const scrollToTop = () => {
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  };

  return (
    <>
      <span
        ref={sentinelRef}
        aria-hidden
        className="pointer-events-none absolute top-[100svh] right-0 size-px"
      />
      <div
        inert={!visible}
        className={`bottom-24x right-24x fixed z-40 transition-[opacity,translate] ${M} ${
          visible
            ? "opacity-100"
            : "translate-y-8x pointer-events-none opacity-0"
        }`}
      >
        <Button
          shape="rounded"
          iconOnly
          iconLeft={<IconAltArrowUp width={24} height={24} />}
          aria-label="برگشت به بالا"
          onPress={scrollToTop}
          className={`size-11 shadow-md transition-[translate,box-shadow] ${M} hover:-translate-y-2x hover:shadow-lg motion-reduce:hover:translate-y-0`}
        />
      </div>
    </>
  );
};

export default BackToTop;
