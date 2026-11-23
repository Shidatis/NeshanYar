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

export function getSketchElementMeta(
  type: string,
  location: "settings" | "layer" = "settings"
) {
  const { label, Icon } = resolveElementMeta(type);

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
