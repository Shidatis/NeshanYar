export type SketchItemType =
  | "text"
  | "rectangle"
  | "circle"
  | "ellipse"
  | "triangle"
  | "polygon"
  | "star"
  | "path";

export type SketchTool =
  | "select"
  | "hand"
  | "ruler"
  | "import"
  | "open"
  | "export"
  | "undo"
  | "redo"
  | "delete"
  | "copy"
  | SketchItemType;

export type Stroke = {
  color: string;
  width: number;
  type: "mitre" | "round" | "bevel";
  position: "inside" | "outside" | "center";
}

type SketchBaseItem = {
  id: string;
  name?: string;

  x?: number;
  y?: number;
  width?: number;
  height?: number;

  // تنظیمات ظاهری مشترک
  fill?: string;
  stroke?: Stroke;
};

export type SketchItem =
  | (SketchBaseItem & {
      type: "text";
      text?: string;
      fontSize?: number;
      fontFamily?: string;
    })
  | (SketchBaseItem & {
      type: Exclude<SketchItemType, "text">;
    });