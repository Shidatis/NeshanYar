"use client";
import LoadingSpinner from "st/components/LoadingSpinner";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import s from "./Book.module.css";
import { IconAltArrowLeft, IconAltArrowRight, IconDownload } from "icons";
const Book = dynamic(() => import("./Book"), { ssr: false });
export default function Catalogue() {
  const root = useRef<HTMLElement>(null);
  const book = useRef<{
    pageFlip: () => { flipPrev: () => void; flipNext: () => void };
  }>(null);
  const count = 14;
  const [page, setPage] = useState(1);
  const [portrait, setPortrait] = useState(true);
  const [expanded, setExpanded] = useState(false);
  useEffect(() => {
    const sync = () => setExpanded(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", sync);
    return () => document.removeEventListener("fullscreenchange", sync);
  }, []);

  const pair = !portrait && page > 1 && page < count;
  function move(next: boolean) {
    const api = book.current?.pageFlip();
    if (next && page < count) api?.flipPrev();
    if (!next && page > 1) api?.flipNext();
  }
  async function fullscreen() {
    if (document.fullscreenElement) await document.exitFullscreen();
    else if (expanded) setExpanded(false);
    else
      try {
        await root.current!.requestFullscreen();
      } catch {
        setExpanded(true);
      }
  }
  return (
    <main
      className={s.reader}
      ref={root}
      data-expanded={expanded}
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") move(true);
        if (e.key === "ArrowRight") move(false);
        if (e.key === "Escape") setExpanded(false);
      }}
    >
      <h1 className="sr-only">کاتالوگ تابلویار</h1>
      <div className={s.stage}>
        <div className={s.viewport} dir="ltr">
          <div
            className={s.loading}
            role="status"
            aria-label="در حال آماده‌سازی کاتالوگ"
          >
            <LoadingSpinner fullPage={false} />
          </div>
          <Book
            book={book}
            count={count}
            setPortrait={setPortrait}
            setPage={setPage}
          />
        </div>
      </div>
      <div className={s.tools}>
        <div className={s.actions}>
          <button className="body-base" onClick={fullscreen}>
            {expanded ? "خروج از تمام‌صفحه" : "تمام‌صفحه"}
          </button>
          <a
            className="body-base gap-4x flex cursor-pointer flex-row items-center"
            href="/catalogue.pdf"
            download
            aria-label="دانلود کاتالوگ"
          >
            دانلود
            <IconDownload width={16} height={16} className="shrink-0" />
          </a>
        </div>
        <nav aria-label="ورق زدن کاتالوگ">
          <button
            className="body-base gap-4x flex cursor-pointer flex-row items-center"
            disabled={page === 1}
            onClick={() => move(false)}
            aria-label="ورق زدن کاتالوگ به عقب"
            aria-disabled={page === 1}
          >
            <IconAltArrowRight width={16} height={16} className="shrink-0" />
            <span className={s.turnLabel}>قبلی</span>
          </button>
          <span className="body-base" dir="ltr" aria-live="polite">
            {pair ? `${page - 1}-${page}/${count}` : `${page}/${count}`}
          </span>
          <button
            className="body-base gap-4x flex cursor-pointer flex-row items-center"
            disabled={page >= count}
            onClick={() => move(true)}
            aria-label="ورق زدن کاتالوگ به جلو"
          >
            <span className={s.turnLabel}>بعدی</span>
            <IconAltArrowLeft width={16} height={16} className="shrink-0" />
          </button>
        </nav>
      </div>
    </main>
  );
}
