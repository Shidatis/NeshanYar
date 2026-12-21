import type { SketchItem } from "../domain/documents";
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
    label: "چندضلعی",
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

type ElementMeta = (typeof ELEMENT_META)[keyof typeof ELEMENT_META];

/**
 * Fallback for item types without a dedicated entry
 * (e.g. imported "svg" or future types).
 */
const FALLBACK_META: Record<string, ElementMeta> = {
  svg: { label: "SVG", Icon: IconPolygon },
};

const UNKNOWN_META: ElementMeta = { label: "شکل", Icon: IconPolygon };

function resolveElementMeta(type: string): ElementMeta {
  if (Object.prototype.hasOwnProperty.call(ELEMENT_META, type)) {
    return ELEMENT_META[type as keyof typeof ELEMENT_META];
  }

  if (Object.prototype.hasOwnProperty.call(FALLBACK_META, type)) {
    return FALLBACK_META[type];
  }

  return UNKNOWN_META;
}

const polygonLabels: Record<number, string> = {
  4: "لوزی",
  5: "پنج‌ضلعی",
  6: "شش‌ضلعی",
  8: "هشت‌ضلعی",
};

function itemMeta(item: SketchItem): ElementMeta {
  if (item.type === "polygon") {
    if (item.sides === 3) return ELEMENT_META.triangle;
    return {
      ...ELEMENT_META.polygon,
      label: polygonLabels[item.sides] ?? `${item.sides.toLocaleString("fa-IR")} ضلعی`,
    };
  }
  if (item.type === "ellipse") {
    // Compare transformed axes so rotation and mirroring preserve a circle.
    const { a, b, c, d } = item.transform;
    const width = item.size.width * Math.hypot(a, b);
    const height = item.size.height * Math.hypot(c, d);
    if (Math.abs(width - height) <= 1e-8 * Math.max(width, height) &&
        Math.abs(a * c + b * d) <= 1e-8 * Math.hypot(a, b) * Math.hypot(c, d)) {
      return ELEMENT_META.circle;
    }
  }
  return resolveElementMeta(item.type);
}

export function getSketchElementMeta(
  item: SketchItem,
  location: "settings" | "layer" = "settings"
) {
  const { label, Icon } = itemMeta(item);

  const size = location === "layer" ? 12 : 24;

  return {
    label,
    icon: (
      <Icon
        width={size}
        height={size}
        fill={location === "layer" && item.type !== "text" ? "black" : "none"}
      />
    ),
  };
}
