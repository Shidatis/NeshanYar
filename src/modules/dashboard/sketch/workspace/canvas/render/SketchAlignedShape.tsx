"use client";

import { useId } from "react";

import type {
  SketchItem,
  Point,
} from "@/modules/dashboard/sketch/domain/documents";

import { boundsFromPoints } from "@/modules/dashboard/sketch/domain/transform/bounds";

import {
  getPolygonVertices,
  getStarVertices,
  verticesToClosedPath,
} from "@/modules/dashboard/sketch/domain/shapes";

type ShapeItem = Extract<
  SketchItem,
  { type: "rectangle" | "ellipse" | "polygon" | "star" }
>;

function geometry(item: ShapeItem) {
  const { width: w, height: h } = item.size;

  if (item.type === "rectangle") {
    return {
      d: `M 0 0 H ${w} V ${h} H 0 Z`,
      bounds: {
        x: 0,
        y: 0,
        width: w,
        height: h,
      },
    };
  }

  if (item.type === "ellipse") {
    const rx = w / 2;
    const ry = h / 2;

    return {
      d: `M 0 ${ry}
          A ${rx} ${ry} 0 1 0 ${w} ${ry}
          A ${rx} ${ry} 0 1 0 0 ${ry} Z`,
      bounds: {
        x: 0,
        y: 0,
        width: w,
        height: h,
      },
    };
  }

  const vertices: readonly Point[] =
    item.type === "polygon" ? getPolygonVertices(item) : getStarVertices(item);

  return {
    d: verticesToClosedPath(vertices),
    bounds: boundsFromPoints(vertices),
  };
}

export default function SketchAlignedShape({
  item,
  zoom,
}: {
  item: ShapeItem;
  zoom: number;
}) {
  const id = useId().replace(/:/g, "");
  const stroke = item.stroke;

  if (!stroke) return null;

  const { d, bounds } = geometry(item);
  const { a, b, c, d: mD, e, f } = item.transform;

  const transform = `matrix(${a} ${b} ${c} ${mD} ${e} ${f})`;

  const safeZoom = Math.max(zoom, 0.001);
  const isHairline = stroke.mode === "hairline";
  const isInside = stroke.position === "inside";

  // Normal Stroke: fixed width in document units.
  // Hairline: fixed width in CSS pixels.
  const documentWidth = isHairline ? 1 / safeZoom : stroke.width;

  const screenStrokeWidth = isHairline ? 2 : stroke.width * 2 * safeZoom;

  // Smallest singular value of the object transform.
  const sumSquares = a * a + b * b + c * c + mD * mD;

  const determinant = a * mD - b * c;

  const discriminant = Math.sqrt(
    Math.max(0, sumSquares * sumSquares - 4 * determinant * determinant),
  );

  const minimumScale = Math.sqrt(Math.max(0, (sumSquares - discriminant) / 2));

  // Mask and ClipPath use local geometry coordinates.
  const localReach = documentWidth / Math.max(minimumScale, 1e-6);

  const padding = localReach * Math.max(2, stroke.miterLimit) + 4;

  const maskBounds = {
    x: bounds.x - padding,
    y: bounds.y - padding,
    width: bounds.width + padding * 2,
    height: bounds.height + padding * 2,
  };
  const insideClipId = `stroke-inside-${id}`;
  const outsideMaskId = `stroke-outside-${id}`;

  return (
    <g data-sketch-shape-item={item.id} transform={transform}>
      <defs>
        {isInside ? (
          <clipPath id={insideClipId} clipPathUnits="userSpaceOnUse">
            <path d={d} />
          </clipPath>
        ) : (
          <mask
            id={outsideMaskId}
            maskUnits="userSpaceOnUse"
            maskContentUnits="userSpaceOnUse"
            style={{ maskType: "luminance" }}
            {...maskBounds}
          >
            <rect {...maskBounds} fill="white" />
            <path d={d} fill="black" />
          </mask>
        )}
      </defs>

      {/* Fill */}
      <path d={d} fill={item.fill ?? "none"} stroke="none" />

      {/* Stroke */}
      <path
        d={d}
        fill="none"
        stroke={stroke.color}
        strokeWidth={screenStrokeWidth}
        strokeLinejoin={stroke.join}
        strokeMiterlimit={stroke.miterLimit}
        vectorEffect="non-scaling-stroke"
        clipPath={isInside ? `url(#${insideClipId})` : undefined}
        mask={!isInside ? `url(#${outsideMaskId})` : undefined}
      />
    </g>
  );
}
