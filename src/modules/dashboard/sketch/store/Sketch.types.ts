export type SketchUnit = "inch" | "mm" | "cm";

export type SketchItemId = string;

// =========================
// Item Types
// =========================

export type SketchItemType =
  | "text"
  | "rectangle"
  | "circle"
  | "ellipse"
  | "triangle"
  | "polygon"
  | "star"
  | "path";

export type SketchShapeType = Exclude<SketchItemType, "text">;

// =========================
// Tools & Commands
// =========================

// ابزارهایی که می‌توانند فعال باقی بمانند
export type SketchTool = "select" | "hand" | "ruler" | SketchItemType;

// عملیات لحظه‌ای
export type SketchCommand =
  | "import"
  | "open"
  | "export"
  | "undo"
  | "redo"
  | "delete"
  | "copy"
  | "duplicate";

// =========================
// Appearance
// =========================

export type StrokeJoin = "miter" | "round" | "bevel";

export type StrokePosition =
  import("@/modules/dashboard/sketch/domain/documents/appearance").StrokePosition;
export type Stroke = {
  color: string;
  width: number;
  type: StrokeJoin;
  position: StrokePosition;
};

// =========================
// Base Item
// =========================

export type SketchBaseItem = {
  id: SketchItemId;
  name?: string;

  // Geometry / Bounds
  x?: number;
  y?: number;
  width?: number;
  height?: number;

  // Appearance
  fill?: string;
  stroke?: Stroke;
  visible?: boolean;
};

// =========================
// Text Item
// =========================

export type SketchTextItem = SketchBaseItem & {
  type: "text";

  text?: string;
  fontSize?: number;
  fontFamily?: string;
};

// =========================
// Shape Item
// =========================

export type SketchShapeItem = SketchBaseItem & {
  type: SketchShapeType;
};

// =========================
// Item Union
// =========================

export type SketchItem = SketchTextItem | SketchShapeItem;

// =========================
// Selection
// =========================

export type SketchSelection = {
  selectedIds: SketchItemId[];
};

// =========================
// Document Changes
// =========================

// برای اعمال تغییرات چندشیئی به صورت اتمیک
export type SketchDocumentChange = {
  add?: SketchItem[];
  update?: SketchItem[];
  remove?: SketchItemId[];
};

// =========================
// Text Preview
// =========================

export type SketchTextPreview = {
  itemId: SketchItemId;
  fontSize?: number;
  fontFamily?: string;
};
