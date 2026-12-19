"use client";
import { createContext, memo, useContext, useState } from "react";
import Image from "next/image";
import FlipBook from "react-pageflip";
import s from "./Book.module.css";

const LoadThrough = createContext(1);
function Sheet({ number, advance }: { number: number; advance: () => void }) {
  const limit = useContext(LoadThrough);
  const [failed, setFailed] = useState(false);
  if (number > limit) return null;
  if (failed) return <span className="body-base">نمایش صفحه ممکن نشد</span>;
  return (
    <Image
      src={`/catalogue/${number - 1}.webp`}
      alt={`صفحه ${number} کاتالوگ تابلویار`}
      width={2880}
      height={1600}
      unoptimized
      draggable={false}
      loading="eager"
      fetchPriority={number === 1 ? "high" : "low"}
      onLoad={advance}
      onError={() => {
        setFailed(true);
        advance();
      }}
    />
  );
}

type BookProps = {
  book: React.RefObject<{
    pageFlip: () => { flipPrev: () => void; flipNext: () => void };
  } | null>;
  count: number;

  setPortrait: (portrait: boolean) => void;
  setPage: (page: number) => void;
};
export default memo(function Book({
  book,
  count,
  setPortrait,
  setPage,
}: BookProps) {
  const [initialized, setInitialized] = useState(false);
  const [completed, setCompleted] = useState(0);
  // Keep each loaded page mounted. Start the next request only after decoding the previous page.
  return (
    <LoadThrough.Provider value={completed + 1}>
      <div className={s.frame} data-ready={initialized && completed > 0}>
        <FlipBook
          ref={book}
          className={s.book}
          style={{}}
          width={1440}
          height={800}
          size="stretch"
          minWidth={1440}
          minHeight={1}
          maxWidth={5000}
          maxHeight={3000}
          startPage={count - 1}
          drawShadow
          flippingTime={700}
          usePortrait
          startZIndex={0}
          autoSize
          maxShadowOpacity={0.35}
          showCover={false}
          mobileScrollSupport
          clickEventForward={false}
          useMouseEvents
          swipeDistance={30}
          showPageCorners
          disableFlipByClick={false}
          renderOnlyPageLengthChange
          onInit={({ data }) => {
            setPortrait(data.mode === "portrait");
            setInitialized(true);
          }}
          onChangeOrientation={({ data }) => setPortrait(data === "portrait")}
          onFlip={({ data }) => setPage(count - data)}
        >
          {/* PageFlip numbers spreads from the left. Reverse the leaves for Persian reading order. */}
          {Array.from({ length: count }, (_, i) => (
            <div className={s.sheet} data-leaf={count - i} key={i} dir="rtl">
              <Sheet
                number={count - i}
                advance={() =>
                  setCompleted((previous) => Math.max(previous, count - i))
                }
              />
            </div>
          ))}
        </FlipBook>
      </div>
    </LoadThrough.Provider>
  );
});
