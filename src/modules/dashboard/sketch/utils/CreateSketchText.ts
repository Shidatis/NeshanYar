import { createSketchId } from "@/modules/dashboard/sketch/utils/createSketchId";

import type { SketchItem } from "../store/Sketch.types";

type TextItem = Extract<SketchItem, { type: "text" }>;

export const createSketchText = (
  x: number,
  y: number
): TextItem => {
  return {
    id: createSketchId(),
    type: "text",
    name: "متن جدید",
    text: "متن جدید",
    x,
    y,
    width: 220,
    height: 48,
    fontFamily: "",
    fontSize: 32,
    fill: "#111111",
    stroke: {
      color: "#111",
      width: 0.1,
      type: "miter",
      position: "outside",
    },
  };
};
