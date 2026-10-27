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

type IconDimensions = {
  width?: number;
  height?: number;
};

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
  { width = 24, height = 24 }: IconDimensions = {}
) {
  const { label, Icon } = ELEMENT_META[type];

  return {
    label,
    icon: <Icon width={width} height={height} />,
  };
}
