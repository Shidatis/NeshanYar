import type { ItemId, Matrix2D, Size } from "./primitives";
import type { PathGeometry, ViewBox } from "./geometry";
import type { Appearance, Fill, StrokeJoin } from "./appearance";
/**
 * Sketch Document — Items
 *
 * تعریف داده‌های قابل ذخیره اشیا.
 * مستقل از React، Zustand و DOM.
 */

// ============================================
// Base Item
// ============================================

export interface ItemBase {
  id: ItemId;

  type: string;

  name?: string;

  visible: boolean;
  /**
   * Semantic rotation in editor degrees.
   * Positive = counterclockwise.
   * Normalized to [0, 360).
   *
   * Undefined for legacy documents; resolved from transform.
   */
  rotationDegrees?: number;

  /**
   * null = شیء در ریشه سند قرار دارد.
   */
  parentId?: ItemId | null;

  /**
   * تبدیل از فضای محلی شیء
   * به فضای محلی والد.
   */
  transform: Matrix2D;

  displayHairline?: {
    join: StrokeJoin;
    miterLimit: number;
  };
}

/**
 * اشیایی که Fill و Stroke دارند.
 */
export interface StyledItem extends ItemBase, Appearance {}

// ============================================
// Parametric Shapes
// ============================================

export interface RectangleItem extends StyledItem {
  type: "rectangle";
  size: Size;
}

export interface EllipseItem extends StyledItem {
  type: "ellipse";
  size: Size;
}

export interface PolygonItem extends StyledItem {
  type: "polygon";
  size: Size;
  sides: number;
}

export interface StarItem extends StyledItem {
  type: "star";
  size: Size;
  points: number;
  innerRatio: number;
}

// ============================================
// Path
// ============================================

/**
 * تمام Subpathهای هندسه باید بسته باشند.
 *
 * اعتبارسنجی این قانون بعداً
 * در لایه Geometry انجام می‌شود.
 */
export interface PathItem extends StyledItem {
  type: "path";
  geometry: PathGeometry;
}

// ============================================
// Text
// ============================================

export type TextGradient = ({
  kind?: "linear";
  x1: number; y1: number; x2: number; y2: number;
} | {
  kind: "radial";
  cx: number; cy: number; r: number; fx: number; fy: number; fr: number;
}) & {
  stops: { offset: number; color: string; opacity: number }[];
};

export interface TextItem extends StyledItem {
  textGradient?: TextGradient;
  type: "text";

  text: string;

  mode: "artistic" | "paragraph";

  fontFamily: string;

  fontSize: number;

  letterSpacing: number;

  /**
   * Stage 40-D (optional, older documents omit it): unscaled Paragraph frame
   * in local units (DesignNext textBaseWidth / textBaseHeight of a
   * paragraph). Text wraps to its width and is clipped at its height.
   * Absent / null for Artistic text (its box follows the content).
   * Resize stretches the frame through `transform` only.
   */
  frame?: Size | null;

  /**
   * Stage 40-D (optional): per-character fill, one entry per UTF-16 code
   * unit of `text` (DesignNext box.charFills). An entry without a color uses
   * `fill`. Absent / null = uniform text painted with `fill`.
   */
  charFills?: (string | null)[] | null;
}

/**
 * مدل پیشرفته متن، از جمله رنگ
 * کاراکترها، GlyphRun و اندازه‌گیری،
 * هنگام انتقال ماژول Text تکمیل می‌شود.
 */

// ============================================
// Group
// ============================================

/**
 * گروه، ظرف اشیاست.
 *
 * فرزندان با parentId به آن
 * اشاره می‌کنند.
 *
 * مختصات هر فرزند نسبت به والد است.
 */
export interface GroupItem extends ItemBase {
  type: "group";
}

// ============================================
// Imported SVG
// ============================================

/**
 * SVG واردشده با حفظ markup.
 *
 * این ساختار برای جلوگیری از
 * ازدست‌رفتن اطلاعات SVG است.
 *
 * markup باید در مرز Import
 * اعتبارسنجی و پاک‌سازی شود.
 */
export interface VectorPath {
  d: string;
  fill: Fill;

  fillRule?: "nonzero" | "evenodd";

  role?: "body" | "dot";
}

export interface ImportedSvgItem extends ItemBase {
  /** Tied to the original id so duplicate shapes remain exportable. */
  assistantBackgroundId?: string;
  /** Absent preserves the source SVG's centered strokes. */
  importedStrokePosition?: "inside" | "outside";
  type: "svg";

  markup: string;

  viewBox: ViewBox;
  geometryPaths?: string[];
  convertedFromText?: boolean;
  importedAppearance?: Appearance & {
    paintMode: "single" | "mixed";
    parts?: SvgPaintPart[];
  };
}

/** Source order excludes definitions. Stroke widths are stored in document px. */
export interface SvgPaintPart extends Appearance {
  path?: { d: string; matrix: Matrix2D; rule: "evenodd" | "nonzero" };
  index: number;
  scale: number;
  fillRef?: string;
  strokeRef?: string;
}

// ============================================
// Extensible Item Type Map
// ============================================

/**
 * این interface در آینده از طریق
 * Declaration Merging قابل توسعه است.
 *
 * اضافه‌کردن Item جدید نباید نیازمند
 * تغییر یک Union مرکزی باشد.
 */
export interface ItemTypeMap {
  rectangle: RectangleItem;
  ellipse: EllipseItem;
  polygon: PolygonItem;
  star: StarItem;
  path: PathItem;
  text: TextItem;
  group: GroupItem;
  svg: ImportedSvgItem | EditableVectorItem;
}

export type ItemType = keyof ItemTypeMap & string;

export type SketchItem = ItemTypeMap[ItemType];

export type ItemOf<T extends ItemType> = ItemTypeMap[T];

export interface EditableVectorItem extends ImportedSvgItem, Appearance {
  textGradient?: TextGradient;
  vectorPaths: VectorPath[];
  clipFrame?: Size | null;
}

export function isEditableVectorItem(
  item: SketchItem,
): item is EditableVectorItem {
  return (
    item.type === "svg" &&
    "vectorPaths" in item &&
    Array.isArray(item.vectorPaths) &&
    item.vectorPaths.length > 0 &&
    "fill" in item &&
    "stroke" in item
  );
}
