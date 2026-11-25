"use client";

import { useId } from "react";

import type {
  EditableVectorItem,
} from "@/modules/dashboard/sketch/domain/documents";

import {
  resolveSvgLocalBounds,
} from "@/modules/dashboard/sketch/domain/transform/svgBounds";
import { localStrokeWidth } from "@/modules/dashboard/sketch/domain/transform/strokeScale";

type Props = {
  item: EditableVectorItem;
  zoom?: number;
};

function isOpaqueFill(fill: string | null): boolean {
  return (
    typeof fill === "string" &&
    /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(fill)
  );
}

export default function SketchVectorGraphic({
  item,
  zoom = 1,
}: Props) {
  const uid = useId().replace(/:/g, "");

  const {
    a,
    b,
    c,
    d,
    e,
    f,
  } = item.transform;

  const transform =
    `matrix(${a} ${b} ${c} ${d} ${e} ${f})`;

  const stroke =
    item.stroke &&
    item.stroke.width > 0 &&
    item.stroke.color.toLowerCase() !== "none"
      ? item.stroke
      : null;

  const safeZoom =
    Number.isFinite(zoom) && zoom > 0
      ? zoom
      : 1;

  const isHairline =
    stroke?.mode === "hairline";

  const isInside =
    stroke?.position === "inside";

  const isOutside =
    stroke?.position === "outside";

  const hasOpaqueFill =
    item.vectorPaths.every((path) =>
      isOpaqueFill(path.fill),
    );

  const needsOutsideMask =
    isOutside && !hasOpaqueFill;

  const strokeBehindFill =
    isOutside && hasOpaqueFill;

  // Normal: DesignNext model (C-4-F stretch fix), width in LOCAL units
  // (width / hypot(a, b)) scaled by the object transform, identical to the
  // SVG export. Hairline: fixed CSS pixels (non-scaling).
  const localWidth = stroke
    ? localStrokeWidth(stroke.width, item.transform)
    : 0;

  const paintedStrokeWidth = stroke
    ? isHairline
      ? 2
      : localWidth * 2
    : 0;

  const documentWidth = stroke
    ? isHairline
      ? 1 / safeZoom
      : stroke.width
    : 0;

  const bounds = resolveSvgLocalBounds(item);

  const sumSquares =
    a * a + b * b + c * c + d * d;

  const determinant = a * d - b * c;

  const discriminant = Math.sqrt(
    Math.max(
      0,
      sumSquares ** 2 - 4 * determinant ** 2,
    ),
  );

  const minimumScale = Math.sqrt(
    Math.max(
      0,
      (sumSquares - discriminant) / 2,
    ),
  );

  const localReach = isHairline
    ? documentWidth /
      Math.max(minimumScale, 1e-6)
    : localWidth;

  const padding = stroke
    ? localReach *
        Math.max(2, stroke.miterLimit) +
      4
    : 0;

  const maskBounds = {
    x: bounds.x - padding,
    y: bounds.y - padding,
    width: bounds.width + padding * 2,
    height: bounds.height + padding * 2,
  };

  const insideId = `vector-inside-${uid}`;
  const outsideId = `vector-outside-${uid}`;
  const frameId = `vector-frame-${uid}`;

  const renderGeometry = () =>
    item.vectorPaths.map((path, index) => (
      <path
        key={index}
        d={path.d}
        fill="black"
        fillRule="nonzero"
        stroke="none"
      />
    ));

  const renderFill = () => (
    <g data-vector-paint-layer="fill">
      {item.vectorPaths.map((path, index) => (
        <path
          key={index}
          d={path.d}
          fill={path.fill ?? "none"}
          fillRule="nonzero"
          stroke="none"
        />
      ))}
    </g>
  );

  const renderStroke = () => {
    if (!stroke) return null;

    return (
      <g
        data-vector-paint-layer="stroke"
        clipPath={
          isInside
            ? `url(#${insideId})`
            : undefined
        }
        mask={
          needsOutsideMask
            ? `url(#${outsideId})`
            : undefined
        }
      >
        {item.vectorPaths.map((path, index) => (
          <path
            key={index}
            d={path.d}
            fill="none"
            stroke={stroke.color}
            strokeWidth={paintedStrokeWidth}
            strokeLinejoin={stroke.join}
            strokeMiterlimit={stroke.miterLimit}
            vectorEffect={
              isHairline
                ? "non-scaling-stroke"
                : undefined
            }
          />
        ))}
      </g>
    );
  };

  return (
    <g
      data-sketch-vector-item={item.id}
      transform={transform}
    >
      <defs>
        {item.clipFrame && (
          <clipPath id={frameId}>
            <rect
              x={0}
              y={0}
              width={item.clipFrame.width}
              height={item.clipFrame.height}
            />
          </clipPath>
        )}

        {isInside && (
          <clipPath
            id={insideId}
            clipPathUnits="userSpaceOnUse"
          >
            {renderGeometry()}
          </clipPath>
        )}

        {needsOutsideMask && (
          <mask
            id={outsideId}
            maskUnits="userSpaceOnUse"
            maskContentUnits="userSpaceOnUse"
            style={{ maskType: "luminance" }}
            {...maskBounds}
          >
            <rect
              {...maskBounds}
              fill="white"
            />

            {renderGeometry()}
          </mask>
        )}
      </defs>

      <g
        clipPath={
          item.clipFrame
            ? `url(#${frameId})`
            : undefined
        }
      >
        {strokeBehindFill && renderStroke()}

        {renderFill()}

        {!strokeBehindFill && renderStroke()}
      </g>
    </g>
  );
}