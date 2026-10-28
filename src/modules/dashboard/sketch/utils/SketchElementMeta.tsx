import type { SketchItem } from "@/modules/dashboard/sketch/store/Sketch.types";

import {
  IconEllipse,
  IconEllipsePill,
  IconPolygon,
  IconRectangle,
  IconStar,
  IconText,
  IconTriangle,
} from "icons";


const ELEMENT_META = {
  circle: {
    label: "دایره",
    Icon: IconEllipse,
  },
  ellipse: {
    label: "بیضی",
    Icon: IconEllipsePill,
  },
  polygon: {
    label: "پنج‌ضلعی",
    Icon: IconPolygon,
  },
  rectangle: {
    label: "مستطیل",
    Icon: IconRectangle,
  },
  star: {
    label: "ستاره",
    Icon: IconStar,
  },
  text: {
    label: "متن",
    Icon: IconText,
  },
  triangle: {
    label: "مثلث",
    Icon: IconTriangle,
  },
  path: {
    label: "مسیر",
    Icon: IconPolygon,
  },
};

export function getSketchElementMeta(
  type: SketchItem["type"],
  location: "settings" | "layer" = "settings"
) {
  const { label, Icon } = ELEMENT_META[type];

  const size = location === "layer" ? 12 : 24;

  return {
    label,
    icon: (
      <Icon
        width={size}
        height={size}
        fill={(location==="layer" && type!=="text") ? "black" : "none"}
      />
    ),
  };
}
