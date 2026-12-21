import { createSketchId } from "@/modules/dashboard/sketch/utils/createSketchId";
import type { SketchItem } from "@/modules/dashboard/sketch/store/Sketch.types";
import { DEFAULT_SHAPE_DIMENSIONS } from "../constants/SketchShapeDefaults";

export type SketchShapeType =
  keyof typeof DEFAULT_SHAPE_DIMENSIONS;

const DEFAULT_SHAPE_NAMES: Record<
  SketchShapeType,
  string
> = {
  rectangle: "مستطیل",
  circle: "دایره",
  ellipse: "بیضی",
  triangle: "مثلث",
  polygon: "پنج‌ضلعی",
  star: "ستاره",
};

export const createSketchShape = (
  type: SketchShapeType,
  centerX: number,
  centerY: number
): SketchItem => {
  const dimensions = DEFAULT_SHAPE_DIMENSIONS[type];

  const { width, height } = dimensions;

  return {
    id: createSketchId(),

    type,
    name: DEFAULT_SHAPE_NAMES[type],

    // قرارگیری مرکز شکل در نقطه کلیک
    x: centerX - width / 2,
    y: centerY - height / 2,

    width,
    height,

    // ویژگی‌های ظاهری اولیه
    fill: "none",
    stroke: {
      color: "#111",
      width: 0.1,
      type: "miter",
      position: "outside",
    },
  };
};
