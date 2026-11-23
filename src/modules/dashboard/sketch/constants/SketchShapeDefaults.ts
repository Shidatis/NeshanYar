import type {
    SketchItemType,
  } from "@/modules/dashboard/sketch/store/Sketch.types";
  
  type ShapeType = Exclude<
    SketchItemType,
    "text" | "path"
  >;
  
  type ShapeDimensions = {
    width: number;
    height: number;
  };
  
  export const DEFAULT_SHAPE_DIMENSIONS: Record<
    ShapeType,
    ShapeDimensions
  > = {
    rectangle: {
      width: 200,
      height: 150,
    },
    circle: {
      width: 150,
      height: 150,
    },
    ellipse: {
      width: 200,
      height: 150,
    },
    triangle: {
      width: 150,
      height: 200,
    },
    polygon: {
      width: 150,
      height: 150,
    },
    star: {
      width: 150,
      height: 150,
    },
  };