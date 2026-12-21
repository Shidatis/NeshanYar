import type { Rect, TextGradient } from "../../../domain/documents";

export default function TextGradientDef({ id, paint, bounds }: {
  id: string;
  paint: TextGradient;
  bounds?: Rect;
}) {
  // Map the gradient once across the whole word, including detached dots.
  const props = {
    id,
    gradientUnits: bounds ? "userSpaceOnUse" : "objectBoundingBox",
    gradientTransform: bounds ? `matrix(${bounds.width} 0 0 ${bounds.height} ${bounds.x} ${bounds.y})` : undefined,
  };
  const stops = paint.stops.map((stop, i) => (
    <stop key={i} offset={stop.offset} stopColor={stop.color} stopOpacity={stop.opacity} />
  ));
  if (paint.kind === "radial") {
    const { cx, cy, r, fx, fy, fr } = paint;
    return <radialGradient {...props} {...{ cx, cy, r, fx, fy, fr }}>{stops}</radialGradient>;
  }
  const { x1, y1, x2, y2 } = paint;
  return <linearGradient {...props} {...{ x1, y1, x2, y2 }}>{stops}</linearGradient>;
}
