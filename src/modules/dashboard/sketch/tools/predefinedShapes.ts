import { IDENTITY_MATRIX, type EditableVectorItem } from "../domain/documents";
import { createPolygonItem } from "../items/polygon";
import { createDefaultShapeAppearance } from "../items/defaultShapeAppearance";
import type { CreateItemToolDefinition } from "../registry/ToolRegistry.types";

export const predefinedShapeLabels = {
  roundedRectangle: "مستطیل گوشه‌گرد", diamond: "لوزی", hexagon: "شش‌ضلعی", octagon: "هشت‌ضلعی",
  arrow: "فلش ساده", doubleArrow: "فلش دوطرفه", bentArrow: "فلش زاویه‌دار",
} as const;
export type PredefinedShapeId = keyof typeof predefinedShapeLabels;

/** Closed vector outlines in local document units, also used for toolbar previews. */
export function predefinedShapePath(id: PredefinedShapeId, w: number, h: number): string {
  const polygon = (points: number[][]) => points.map(([x, y], i) => `${i ? "L" : "M"}${x * w} ${y * h}`).join(" ") + "Z";
  if (id === "roundedRectangle") {
    const r = Math.min(w, h) * 0.18;
    return `M${r} 0H${w-r}Q${w} 0 ${w} ${r}V${h-r}Q${w} ${h} ${w-r} ${h}H${r}Q0 ${h} 0 ${h-r}V${r}Q0 0 ${r} 0Z`;
  }
  if (id === "arrow") return polygon([[0,.3],[.62,.3],[.62,0],[1,.5],[.62,1],[.62,.7],[0,.7]]);
  if (id === "doubleArrow") return polygon([[0,.5],[.28,0],[.28,.3],[.72,.3],[.72,0],[1,.5],[.72,1],[.72,.7],[.28,.7],[.28,1]]);
  if (id === "bentArrow") return polygon([[0,1],[0,.25],[.65,.25],[.65,0],[1,.4],[.65,.8],[.65,.55],[.3,.55],[.3,1]]);
  const sides = id === "diamond" ? 4 : id === "hexagon" ? 6 : 8;
  return polygon(Array.from({ length: sides }, (_, i) => {
    const angle = -Math.PI / 2 + i * Math.PI * 2 / sides;
    return [.5 + .5 * Math.cos(angle), .5 + .5 * Math.sin(angle)];
  }));
}

export const predefinedShapeTools: CreateItemToolDefinition[] = (Object.keys(predefinedShapeLabels) as PredefinedShapeId[]).map(id => ({
  id, label: predefinedShapeLabels[id], kind: "create-item", cursor: "default",
  itemType: id === "diamond" || id === "hexagon" || id === "octagon" ? "polygon" : "svg",
  createItem(context) {
    if (id === "diamond" || id === "hexagon" || id === "octagon") {
      return { ...createPolygonItem(context, id === "diamond" ? 4 : id === "hexagon" ? 6 : 8), name: predefinedShapeLabels[id] };
    }
    const { width, height } = context.size ?? { width: 180, height: 120 };
    if (![width, height].every(value => Number.isFinite(value) && value > 0)) throw new Error("Invalid shape dimensions");
    const d = predefinedShapePath(id, width, height);
    const appearance = createDefaultShapeAppearance();
    const item: EditableVectorItem = {
      id: context.id, type: "svg", name: predefinedShapeLabels[id], visible: true,
      transform: { ...IDENTITY_MATRIX, e: context.center.x - width / 2, f: context.center.y - height / 2 },
      viewBox: { x: 0, y: 0, width, height },
      markup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}"><path d="${d}"/></svg>`,
      geometryPaths: [d], vectorPaths: [{ d, fill: appearance.fill }], ...appearance,
    };
    return item;
  },
}));
