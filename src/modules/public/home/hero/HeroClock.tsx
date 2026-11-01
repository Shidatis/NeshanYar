"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

const ASSET_DIR = "/images/public/home/hero/clock";

/** Figma frame 10659:67327 (348×374); the hands pivot here. */
const PIVOT = { x: 69.5, y: 99 } as const;

/**
 * Dial ticks, drawn around the ring centre (Figma's tick group sat 9.5px left of it).
 * Geometry from the Figma tick SVGs: radius to the outer end 172, index 0 at 12, clockwise.
 * Colours: #132845 → secondary-500, #B4DADA → primary-200 (closest default-theme tokens).
 */
const TICK_OUTER_RADIUS = 172;

const TICK_STYLES = {
  /** 12 / 3 / 6 / 9 */
  quarter: {
    length: 16,
    width: 2.8,
    opacity: 1,
    className: "stroke-secondary-500",
  },
  /** other 5-minute marks */
  five: {
    length: 12,
    width: 1.8,
    opacity: 0.55,
    className: "stroke-secondary-500",
  },
  /** minute marks */
  minor: { length: 6, width: 1, opacity: 1, className: "stroke-primary-200" },
} as const;

const round = (value: number) => Math.round(value * 100) / 100;

const TICK_LINES = Array.from({ length: 60 }, (_, index) => {
  const style: keyof typeof TICK_STYLES =
    index % 15 === 0 ? "quarter" : index % 5 === 0 ? "five" : "minor";
  const angle = (index * 6 * Math.PI) / 180;
  const dx = Math.sin(angle);
  const dy = -Math.cos(angle);
  const inner = TICK_OUTER_RADIUS - TICK_STYLES[style].length;
  return {
    index,
    style,
    x1: round(PIVOT.x + dx * inner),
    y1: round(PIVOT.y + dy * inner),
    x2: round(PIVOT.x + dx * TICK_OUTER_RADIUS),
    y2: round(PIVOT.y + dy * TICK_OUTER_RADIUS),
  };
});

const toFa = (value: number, pad = 1) =>
  value.toLocaleString("fa-IR", {
    minimumIntegerDigits: pad,
    useGrouping: false,
  });

const WEEKDAY = new Intl.DateTimeFormat("fa-IR", { weekday: "long" });
const DAY_MONTH = new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
  day: "numeric",
  month: "long",
});

/** «۲:۰۴ ب.ظ» like the design. */
const formatTime = (date: Date) => {
  const hours = date.getHours();
  return `${toFa(hours % 12 || 12)}:${toFa(date.getMinutes(), 2)} ${hours < 12 ? "ق.ظ" : "ب.ظ"}`;
};

/** A hand anchored at the pivot; angle is clockwise from 12 o'clock. */
const Hand = ({
  length,
  width,
  angle,
  className,
}: {
  length: number;
  width: number;
  angle: number;
  className: string;
}) => (
  <span
    className={`rounded-16r absolute ${className}`}
    style={{
      left: PIVOT.x - width / 2,
      top: PIVOT.y - length,
      width,
      height: length,
      transform: `rotate(${angle}deg)`,
      transformOrigin: "50% 100%",
    }}
  />
);

const Asset = ({
  name,
  className,
  style,
}: {
  name: string;
  className: string;
  style?: React.CSSProperties;
}) => (
  <div className={`absolute ${className}`} style={style}>
    <Image src={`${ASSET_DIR}/${name}.svg`} alt="" fill unoptimized />
  </div>
);

/**
 * Hero corner clock (Figma 10659:67327): live time, hands and date.
 * z-0 keeps the text's z-10 inside the clock, so the hero mockup (later in the DOM) stays on top.
 * Scaled from the top-left corner on small screens (no mobile frame in Figma).
 */
const HeroClock = () => {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    const tick = () => setNow(new Date());
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);

  // Clockwise degrees from 12 o'clock (each hand rests pointing up).
  const hourAngle = now
    ? (now.getHours() % 12) * 30 + now.getMinutes() * 0.5
    : 0;
  const minuteAngle = now ? now.getMinutes() * 6 + now.getSeconds() * 0.1 : 0;
  const secondAngle = now ? now.getSeconds() * 6 : 0;

  return (
    <div
      aria-hidden
      dir="ltr"
      className="pointer-events-none absolute top-0 left-0 z-0 h-[374px] w-[348px] origin-top-left scale-50 overflow-hidden sm:scale-75 lg:scale-100"
    >
      <div className="hero-fade absolute inset-0">
        <Asset
          name="ellipse-3"
          className="top-[-126px] left-[-155px] h-[450px] w-[449px]"
        />
        {/* Figma left -204 → centre 71; centred on the ring (69.5 - 275). */}
        <Asset
          name="ellipse-4"
          className="top-[-176px] left-[-205.5px] size-[550px]"
        />
      </div>

      {now ? (
        <>
          <Hand
            length={140}
            width={2}
            angle={secondAngle}
            className="bg-accent-500"
          />
          <Hand
            length={60}
            width={4}
            angle={hourAngle}
            className="bg-secondary-500"
          />
          <Hand
            length={120}
            width={4}
            angle={minuteAngle}
            className="bg-primary-500"
          />
          {/* Centre cap above the hands' base ends. */}
          <Asset
            name="ellipse-7"
            className="size-[12px] -translate-1/2"
            style={{ left: PIVOT.x, top: PIVOT.y }}
          />
          <Asset
            name="ellipse-6"
            className="size-[8px] -translate-1/2"
            style={{ left: PIVOT.x, top: PIVOT.y }}
          />
        </>
      ) : null}

      <svg
        aria-hidden
        width={348}
        height={374}
        viewBox="0 0 348 374"
        fill="none"
        className="hero-fade absolute inset-0 overflow-visible"
      >
        {TICK_LINES.map(({ index, x1, y1, x2, y2, style }) => (
          <line
            key={index}
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            strokeWidth={TICK_STYLES[style].width}
            strokeLinecap="round"
            opacity={TICK_STYLES[style].opacity}
            className={TICK_STYLES[style].className}
          />
        ))}
      </svg>

      {now ? (
        <div
          dir="rtl"
          className="gap-2x absolute top-[122px] left-[141px] z-10 flex -translate-1/2 flex-col items-center text-center whitespace-nowrap"
        >
          <p className="heading-6 text-font-brand">{WEEKDAY.format(now)}</p>
          <div className="body-xs text-font-default gap-16x flex items-start">
            <p>{DAY_MONTH.format(now)}</p>
            <p>|</p>
            <p>{formatTime(now)}</p>
          </div>
        </div>
      ) : null}
    </div>
  );
};

export default HeroClock;
