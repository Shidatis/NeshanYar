import {
  fromDocumentUnit,
  type DisplayUnit,
  type Point,
} from "@/modules/dashboard/sketch/domain/documents";
import { MIN_ZOOM } from "@/modules/dashboard/sketch/application/viewport/viewport";
export type MeasureResult = {
  a: Point;
  b: Point;
};

type Props = {
  a: Point;
  b: Point | null;
  zoom: number;
  unit: DisplayUnit;
};

export function formatMeasureLength(value: number, unit: DisplayUnit): string {
  const length = fromDocumentUnit(value, unit);

  return `${Number(length.toFixed(3))} ${unit === "inch" ? "in" : unit}`;
}

export default function MeasureOverlay({ a, b, zoom, unit }: Props) {
  const scale = 1 / Math.max(zoom, MIN_ZOOM);
  const color = "#DC2626";

  if (!b) {
    return (
      <circle
        cx={a.x}
        cy={a.y}
        r={4 * scale}
        fill={color}
        pointerEvents="none"
      />
    );
  }

  const dx = b.x - a.x;
  const dy = b.y - a.y;

  const distance = Math.hypot(dx, dy);

  const mx = (a.x + b.x) / 2;
  const my = (a.y + b.y) / 2;

  const label = formatMeasureLength(distance, unit);

  const labelWidth = Math.max(58, label.length * 7.2) * scale;

  return (
    <g data-measure-overlay pointerEvents="none">
      <line
        x1={a.x}
        y1={a.y}
        x2={b.x}
        y2={b.y}
        stroke={color}
        strokeWidth={1.5}
        vectorEffect="non-scaling-stroke"
      />

      {[a, b].map((point, index) => (
        <circle
          key={index}
          cx={point.x}
          cy={point.y}
          r={4 * scale}
          fill={color}
        />
      ))}

      <rect
        x={mx - labelWidth / 2}
        y={my - 26 * scale}
        width={labelWidth}
        height={20 * scale}
        rx={3 * scale}
        fill="#FFFFFF"
        stroke={color}
        strokeWidth={1}
        vectorEffect="non-scaling-stroke"
      />

      <text
        x={mx}
        y={my - 12 * scale}
        textAnchor="middle"
        fontSize={12 * scale}
        fill={color}
      >
        {label}
      </text>
    </g>
  );
}
