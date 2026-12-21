"use client";

import { memo, useMemo } from "react";

import type { DisplayUnit } from "@/modules/dashboard/sketch/domain/documents";
import {
  buildRulerTicks,
  type RulerResult,
} from "@/modules/dashboard/sketch/application/viewport/ruler";
import type { ViewportState } from "@/modules/dashboard/sketch/application/viewport/viewport";

export const RULER_THICKNESS_PX = 20;

const UNIT_LABEL: Record<DisplayUnit, string> = {
  mm: "mm",
  cm: "cm",
  inch: "in",
};

function safeTicks(
  viewport: Readonly<ViewportState>,
  axis: "horizontal" | "vertical",
  length: number,
  unit: DisplayUnit,
): RulerResult | null {
  try {
    return buildRulerTicks(viewport, axis, length, unit);
  } catch {
    return null;
  }
}

/**
 * Horizontal + vertical rulers over the canvas (view only: no Document,
 * History or geometry change). Tick positions come from buildRulerTicks:
 * origin = document (0,0) = page top-left, negative values outside it.
 */
function SketchRulers({
  viewport,
  width,
  height,
  unit,
}: {
  viewport: Readonly<ViewportState>;
  width: number;
  height: number;
  unit: DisplayUnit;
}) {
  const { zoom, offsetX, offsetY } = viewport;
  const horizontal = useMemo(
    () => safeTicks({ zoom, offsetX, offsetY }, "horizontal", width, unit),
    [zoom, offsetX, offsetY, width, unit],
  );
  const vertical = useMemo(
    () => safeTicks({ zoom, offsetX, offsetY }, "vertical", height, unit),
    [zoom, offsetX, offsetY, height, unit],
  );
  const t = RULER_THICKNESS_PX;

  return (
    <svg
      data-sketch-rulers=""
      aria-hidden
      className="pointer-events-none absolute top-0 left-0 select-none"
      width={width}
      height={height}
      style={{ direction: "ltr" }}
    >
      <g data-ruler-axis="horizontal">
        <rect
          x={0}
          y={0}
          width={width}
          height={t}
          fill="var(--color-surface-default)"
        />
        <line
          x1={0}
          y1={t - 0.5}
          x2={width}
          y2={t - 0.5}
          stroke="var(--color-border-default)"
        />
        {horizontal?.ticks.map((tick, index) => {
          const x = Math.round(tick.screenPosition) + 0.5;
          if (x < t) return null;
          return (
            <g key={`h${index}`}>
              <line
                x1={x}
                y1={tick.major ? 2 : t - 6}
                x2={x}
                y2={t}
                stroke="var(--color-font-neutral)"
                strokeWidth={1}
              />
              {tick.label !== undefined && (
                <text
                  x={x + 3}
                  y={10}
                  fontSize={9}
                  fill="var(--color-font-default)"
                  fontFamily="sans-serif"
                >
                  {tick.label}
                </text>
              )}
            </g>
          );
        })}
      </g>
      <g data-ruler-axis="vertical">
        <rect
          x={0}
          y={0}
          width={t}
          height={height}
          fill="var(--color-surface-default)"
        />
        <line
          x1={t - 0.5}
          y1={0}
          x2={t - 0.5}
          y2={height}
          stroke="var(--color-border-default)"
        />
        {vertical?.ticks.map((tick, index) => {
          const y = Math.round(tick.screenPosition) + 0.5;
          if (y < t) return null;
          return (
            <g key={`v${index}`}>
              <line
                x1={tick.major ? 2 : t - 6}
                y1={y}
                x2={t}
                y2={y}
                stroke="var(--color-font-neutral)"
                strokeWidth={1}
              />
              {tick.label !== undefined && (
                <text
                  x={10}
                  y={y + 3}
                  fontSize={9}
                  fill="var(--color-font-default)"
                  fontFamily="sans-serif"
                  transform={`rotate(-90 10 ${y + 3})`}
                >
                  {tick.label}
                </text>
              )}
            </g>
          );
        })}
      </g>
      <rect
        x={0}
        y={0}
        width={t}
        height={t}
        fill="var(--color-surface-subtle)"
      />
      <text
        x={t / 2}
        y={t / 2 + 3}
        fontSize={8}
        textAnchor="middle"
        fill="var(--color-font-default)"
        fontFamily="sans-serif"
      >
        {UNIT_LABEL[unit]}
      </text>
    </svg>
  );
}

export default memo(SketchRulers);
