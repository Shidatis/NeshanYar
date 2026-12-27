import { ExportMarkers, ExportWarning } from "../ExportDiagnostics";
import SketchFontCoverageNotice from "./SketchFontCoverageNotice";
import { Button as MenuAnchor } from "react-aria-components";
import ActionMenu, { type ActionMenuItem } from "st/components/ActionMenu";
import { getOutermostGroupId, getRenderableSelectionIds } from "../../../domain/groups/groupTree";
import rotationPreviewStyles from "./RotationPreview.module.css";
import { useTouchNavigation } from "../hooks/useTouchNavigation";
import type { MoveGuide } from "../../../application/interactions/move/moveAlignment";
import { alignmentCommands, type Alignment } from "../../../operations/align-selection/definition";
import { ZOOM_FACTOR } from "../../../application/viewport/viewport";
import { shouldSelectAllCanvasItems } from "../controllers/selectAllShortcut";
import SketchVectorGraphic from "./SketchVectorGraphic";
import { isEditableVectorItem } from "@/modules/dashboard/sketch/domain/documents";
import {
  INITIAL_VIEWPORT,
  type ViewportState,
} from "@/modules/dashboard/sketch/application/viewport/viewport";
import {
  memo,
  useMemo,
  useCallback,
  useRef,
  type PointerEvent as ReactPointerEvent,
  useState,
  useEffect,
  useLayoutEffect,
  useSyncExternalStore,
  useImperativeHandle,
  type Ref,
  type ReactNode,
} from "react";
import { designShortcut, nudgeMm, type DesignCommand } from "../../designShortcuts";
import { shortcutCode } from "../../shortcutCode";
import { knifeEnd } from "../../../commands/knife";
import type { Point } from "@/modules/dashboard/sketch/domain/documents";
import {
  clientPointToDocument,
  getDocumentUnitsPerCssPixel,
  resolvePasteTarget,
} from "@/modules/dashboard/sketch/workspace/canvas/pointerCoordinates";
import {
  getTextMetricsVersion,
  subscribeTextMetrics,
} from "@/modules/dashboard/sketch/domain/text/textMetrics";
import type { TextDraftItem } from "@/modules/dashboard/sketch/application/interactions/text/textEditing";
import type { TextRange } from "@/modules/dashboard/sketch/domain/text/charFills";
import { installSvgTextMeasurer } from "@/modules/dashboard/sketch/workspace/canvas/render/svgTextMeasurer";
import SketchTextEditor from "@/modules/dashboard/sketch/workspace/canvas/render/SketchTextEditor";
import SketchTextGraphic from "@/modules/dashboard/sketch/workspace/canvas/render/SketchTextGraphic";
import {
  getPolygonVertices,
  getStarVertices,
  verticesToClosedPath,
} from "@/modules/dashboard/sketch/domain/shapes";
import type {
  DisplayUnit,
  SketchDocument,
  SketchItem,
  Rect,
} from "@/modules/dashboard/sketch/domain/documents";

import SelectionBoundsOverlay, {
  getResizeCursor,
} from "@/modules/dashboard/sketch/workspace/canvas/overlays/SelectionBoundsOverlay";
import type { ResizePointerModifiers } from "@/modules/dashboard/sketch/application/interactions/resize/cornerResizePointer";
import type { ResizeHandle } from "@/modules/dashboard/sketch/application/interactions/resize/resizeHandle";
import { hitTestDocument } from "@/modules/dashboard/sketch/domain/hitTesting/hitTestDocument";
import type { SelectionTransformMode } from "@/modules/dashboard/sketch/application/interactions/rotation/selectionTransformMode";
import CanvasFooter from "@/modules/dashboard/sketch/workspace/canvasBottom/CanvasFooter";
import SketchCanvasToolbar from "@/modules/dashboard/sketch/workspace/canvas/chrome/SketchCanvasToolbar";
import { isShapeDrawToolId } from "@/modules/dashboard/sketch/tools/shapeDrawTools";
import {
  createGestureOwnership,
  type ActiveCanvasGesture,
  type CanvasGestureKind,
} from "@/modules/dashboard/sketch/workspace/canvas/controllers/gestureOwnership";
import {
  beginOwnedGesture,
  routeCanvasPointerDown,
} from "@/modules/dashboard/sketch/workspace/canvas/controllers/gestureStartRouter";
import {
  getOwnerFor,
  isTextEditingEscapeTarget,
  releaseCaptureSafely,
  routeOwnedPointerMove,
  routeOwnedPointerUp,
  routeOwnedCancel,
  shouldCancelOwnerOnEscape,
} from "@/modules/dashboard/sketch/workspace/canvas/controllers/gesturePointerRouting";
import { captureOrRollback } from "@/modules/dashboard/sketch/workspace/canvas/controllers/gestureOwnershipBridge";
import {
  finishOwnedPan,
  canvasOwnsKeyEvent,
  isEditableKeyTarget,
  isInteractiveKeyTarget,
  panButtonsMask,
  resolvePanStartRoute,
  resolveSpaceKeyDown,
  routePanLostPointerCapture,
  shouldFitPageOnKey,
  shouldSelectHandOnKey,
  type PanStartRoute,
} from "@/modules/dashboard/sketch/workspace/canvas/controllers/quickPan";
import { getSelectionVisualBounds, groupDragTarget } from "@/modules/dashboard/sketch/workspace/canvas/selectionVisualBounds";
import { shouldDeleteCanvasSelection } from "@/modules/dashboard/sketch/workspace/canvas/controllers/deleteShortcut";
import SketchAlignedShape from "@/modules/dashboard/sketch/workspace/canvas/render/SketchAlignedShape";
import { createItemVisibilityResolver } from "@/modules/dashboard/sketch/domain/groups/groupTree";
import { resolveClipboardShortcut } from "@/modules/dashboard/sketch/workspace/canvas/controllers/clipboardShortcuts";
import { screenStrokeOverride } from "./canvasStroke";
import { localStrokeWidth } from "@/modules/dashboard/sketch/domain/transform/strokeScale";
import SketchImportedSvgGraphic from "@/modules/dashboard/sketch/workspace/canvas/render/SketchImportedSvgGraphic";
import MeasureOverlay, {
  formatMeasureLength,
  type MeasureResult,
} from "../overlays/MeasureOverlay";
import Button from "st/components/Button";
import { IconTrashBin } from "icons";

// Stage 40-B: real (browser) text measurement for Artistic text geometry.
installSvgTextMeasurer();

export interface SketchCanvasHandle {
  endGestureForClear(): void;
  isGestureActive(): boolean;
}

interface SketchCanvasProps {
  arrangeItems?: ActionMenuItem[];
  quickSelectionControls?: ReactNode;
  multiSelect?: boolean;
  ref?: Ref<SketchCanvasHandle>;
  onDeleteSelection?: () => boolean;
  onSelectAll?: () => boolean;
  onAlignSelection?: (mode: Alignment, pointer?: Point) => boolean;
  onCommand?: (command: DesignCommand) => boolean;
  onNudge?: (delta: Point) => boolean;
  onConvertOutline?: () => void;
  onGroupSelection?: (ungroup: boolean, all?: boolean) => boolean;
  onCopySelection?: () => boolean;
  onPasteSelection?: (target: Point) => boolean;
  onDuplicateSelection?: () => boolean;
  viewport?: Readonly<ViewportState>;
  onZoomAt?: (zoom: number, anchor: Point) => void;
  onScaleAt?: (factor: number, anchor: Point) => void;
  onPan?: (dx: number, dy: number) => void;
  onViewportRestore?: (viewport: ViewportState) => void;
  /** E-41-E-1: Fit to Page (footer button, Shift+F4). Viewport only. */
  onFitToPage?: () => void;
  onCanvasSizeChange?: (size: { width: number; height: number }) => void;
  onPageOrientationChange?: (orientation: "landscape" | "portrait") => void;
  onImportSvg?: () => void;
  onOpenSvg?: () => void;
  onUnitChange?: (unit: DisplayUnit) => void;
  document: SketchDocument;
  operationStatus?: string;
  rotationOriginalDocument?: SketchDocument;
  /** Selected items for the shared painted outline and gesture handles. */
  selectedIds?: readonly string[];
  selectionBounds?: Rect | null;
  /** T-151: rotation pivot (document coords), independent of the bbox. */
  rotationPivot?: Point | null;
  onDocumentPointerDown?: (
    point: Point,
    shiftKey: boolean,
    deepSelect?: boolean,
    cycle?: boolean,
  ) => void;
  onResizeStart?: (
    handle: ResizeHandle,
    pointerId: number,
    point?: Point,
    screenScale?: number,
  ) => boolean;
  onResizeMove?: (
    pointerId: number,
    point: Point,
    modifiers: ResizePointerModifiers,
  ) => void;
  onResizeEnd?: (
    pointerId: number,
    point: Point,
    modifiers: ResizePointerModifiers,
  ) => void;
  onResizeCancel?: (pointerId: number) => void;

  marqueeBounds?: Rect | null;
  moveGuides?: readonly MoveGuide[];

  onMarqueeStart?: (
    point: Point,
    pointerId: number,
    shiftKey: boolean,
    altKey: boolean,
    /** Document units per CSS px at the current zoom (Stage 40-B). */
    documentUnitsPerCssPixel?: number,
  ) => boolean;

  onMarqueeMove?: (pointerId: number, point: Point) => void;

  onMarqueeEnd?: (pointerId: number, point: Point) => void;

  onMarqueeCancel?: (pointerId: number) => void;

  onMoveStart?: (
    point: Point,
    pointerId: number,
    documentUnitsPerCssPixel?: number,
    groupId?: string,
  ) => boolean;

  onMoveMove?: (pointerId: number, point: Point) => void;

  onMoveEnd?: (pointerId: number, point: Point) => void;

  onMoveCancel?: (pointerId: number) => void;

  transformMode?: SelectionTransformMode;
  onRotateStart?: (point: Point, pointerId: number, bounds?: Rect) => boolean;

  onRotateMove?: (pointerId: number, point: Point) => void;

  onRotateEnd?: (pointerId: number, point: Point) => void;

  onRotateCancel?: (pointerId: number) => void;

  activeToolId?: string;
  onCut?: (a: Point, b: Point, targets: string[]) => void;
  onActiveToolChange?: (toolId: string) => void;

  onDrawStart?: (
    point: Point,
    pointerId: number,
    /** Document units per CSS px at the current zoom (Stage 40-B). */
    documentUnitsPerCssPixel?: number,
  ) => boolean;

  onDrawMove?: (pointerId: number, point: Point) => void;

  onDrawEnd?: (pointerId: number, point: Point) => void;

  onDrawCancel?: (pointerId: number) => void;

  /** Stage 40-B: text tool click inside the page. */
  onTextPlace?: (point: Point) => boolean;
  /**
   * Stage 40-D: text tool press inside the page, started as an owned "draw"
   * gesture (press/drag decides Artistic vs Paragraph on release).
   */
  onTextCreateStart?: (
    point: Point,
    pointerId: number,
    documentUnitsPerCssPixel?: number,
  ) => boolean;
  /** Stage 40-D: edit the text item at this point (text tool / double click). */
  onTextEditAt?: (point: Point) => boolean;
  /** Text being edited (new draft or working copy of an existing item). */
  textDraft?: TextDraftItem | null;
  onTextDraftChange?: (text: string) => void;
  onTextDraftCommit?: () => void;
  onTextSelectionChange?: (range: TextRange | null) => void;
  /** Paragraph frame preview while dragging with the text tool. */
  textFramePreview?: Rect | null;
  /** Paragraph frames whose text overflows (UI indicator only). */
  textOverflowFrames?: readonly TextOverflowFrame[];
  onMeasurementCountChange?: (count: number) => void;
}

export interface TextOverflowFrame {
  id: string;
  transform: SketchItem["transform"];
  width: number;
  height: number;
}

type ShapeItem = Extract<
  SketchItem,
  {
    type: "rectangle" | "ellipse" | "polygon" | "star";
  }
>;

function getShapeStrokeProps(item: Pick<ShapeItem, "stroke" | "transform">, zoom: number) {
  const stroke = item.stroke;

  if (!stroke) {
    return {
      stroke: "none" as const,
    };
  }

  const pixelStroke = screenStrokeOverride(stroke, zoom);

  return {
    stroke: stroke.color,

    // Clamp only the on-screen width; keep the original stroke for export.
    strokeWidth: pixelStroke || localStrokeWidth(stroke.width, item.transform),

    strokeLinejoin: stroke.join,
    strokeMiterlimit: stroke.miterLimit,

    // Keep Hairline thickness independent of zoom.
    vectorEffect: pixelStroke ? ("non-scaling-stroke" as const) : undefined,
  };
}

function renderConvertHairline(item: SketchItem) {
  const hairline = item.displayHairline;

  if (!hairline) return null;

  if ("stroke" in item && item.stroke) return null;

  if (item.type === "svg" && item.importedAppearance?.stroke) {
    return null;
  }

  const { a, b, c, d, e, f } = item.transform;

  const transform = `matrix(${a} ${b} ${c} ${d} ${e} ${f})`;

  const props = {
    fill: "none",
    stroke: "#000000",
    strokeWidth: 1,
    strokeLinejoin: hairline.join,
    strokeMiterlimit: hairline.miterLimit,
    vectorEffect: "non-scaling-stroke" as const,
    pointerEvents: "none" as const,
  };

  switch (item.type) {
    case "rectangle":
      return (
        <rect
          {...props}
          transform={transform}
          width={item.size.width}
          height={item.size.height}
        />
      );

    case "ellipse":
      return (
        <ellipse
          {...props}
          transform={transform}
          cx={item.size.width / 2}
          cy={item.size.height / 2}
          rx={item.size.width / 2}
          ry={item.size.height / 2}
        />
      );

    case "polygon":
    case "star":
      return (
        <path
          {...props}
          transform={transform}
          d={verticesToClosedPath(
            item.type === "polygon"
              ? getPolygonVertices(item)
              : getStarVertices(item),
          )}
        />
      );

    case "path":
      return <path {...props} transform={transform} d={item.geometry.d} />;

    case "svg":
      return (
        <g transform={transform}>
          {(isEditableVectorItem(item)
            ? item.vectorPaths.map((p) => p.d)
            : (item.geometryPaths ?? [])
          ).map((d, index) => (
            <path key={index} {...props} d={d} />
          ))}
        </g>
      );

    default:
      return null;
  }
}

function renderItemGeometry(item: SketchItem, zoom: number) {
  if (!item.visible) {
    return null;
  }

  const { a, b, c, d, e, f } = item.transform;

  const transform = `matrix(${a} ${b} ${c} ${d} ${e} ${f})`;
  if (
    (item.type === "rectangle" ||
      item.type === "ellipse" ||
      item.type === "polygon" ||
      item.type === "star") &&
    item.stroke &&
    (item.stroke.position === "inside" || item.stroke.position === "outside")
  ) {
    return <SketchAlignedShape key={item.id} item={item} zoom={zoom} />;
  }
  switch (item.type) {
    case "rectangle":
      return (
        <rect
          key={item.id}
          x={0}
          y={0}
          width={item.size.width}
          height={item.size.height}
          transform={transform}
          fill={item.fill ?? "none"}
          {...getShapeStrokeProps(item, zoom)}
        />
      );

    case "ellipse":
      return (
        <ellipse
          key={item.id}
          cx={item.size.width / 2}
          cy={item.size.height / 2}
          rx={item.size.width / 2}
          ry={item.size.height / 2}
          transform={transform}
          fill={item.fill ?? "none"}
          {...getShapeStrokeProps(item, zoom)}
        />
      );

    case "polygon":
      return (
        <path
          key={item.id}
          d={verticesToClosedPath(getPolygonVertices(item))}
          transform={transform}
          fill={item.fill ?? "none"}
          {...getShapeStrokeProps(item, zoom)}
        />
      );

    case "star":
      return (
        <path
          key={item.id}
          d={verticesToClosedPath(getStarVertices(item))}
          transform={transform}
          fill={item.fill ?? "none"}
          {...getShapeStrokeProps(item, zoom)}
        />
      );

    case "text":
      // Stage 40-D: Artistic + Paragraph text, charFills, outside stroke.
      // Same layout as hit test / bounds (domain/text/textMetrics).
      return <SketchTextGraphic key={item.id} item={item} zoom={zoom} />;
    case "svg":
      if (isEditableVectorItem(item)) {
        return <SketchVectorGraphic key={item.id} item={item} zoom={zoom} />;
      }

      return <SketchImportedSvgGraphic key={item.id} item={item} zoom={zoom} />;

    default:
      return null;
  }
}
function renderItem(item: SketchItem, zoom: number) {
  if (!item.visible) return null;

  return (
    <g key={item.id}>
      {renderItemGeometry(item, zoom)}
      {renderConvertHairline(item)}
    </g>
  );
}

function getCanvasItemZoom(item: SketchItem, zoom: number): number {
  switch (item.type) {
    case "rectangle":
    case "ellipse":
    case "polygon":
    case "star":
      return item.stroke ? zoom : 1;
    default:
      return zoom;
  }
}

const CanvasItem = memo(function CanvasItem({ item, zoom }: {
  item: SketchItem;
  zoom: number;
  // Invalidate memoized text after a font finishes loading.
  textMetricsVersion: number;
}) {
  return renderItem(item, zoom);
});

const SketchCanvas = ({
  arrangeItems,
  quickSelectionControls,
  multiSelect = false,
  ref,
  onDeleteSelection,
  onSelectAll,

  onAlignSelection,

  onCommand,
  onNudge,
  onConvertOutline,
  onGroupSelection,
  onCopySelection,
  onPasteSelection,
  onDuplicateSelection,
  document,
  viewport = INITIAL_VIEWPORT,
  onZoomAt,
  onScaleAt,
  onPan,
  onViewportRestore,
  onFitToPage,
  onCanvasSizeChange,
  onPageOrientationChange,
  onImportSvg,
  onOpenSvg,
  onUnitChange,
  selectionBounds = null,
  operationStatus,
  rotationOriginalDocument,
  rotationPivot = null,
  selectedIds,
  onResizeStart,
  onResizeMove,
  onResizeEnd,
  onResizeCancel,
  onDocumentPointerDown,
  marqueeBounds = null,
  moveGuides = [],
  onMarqueeStart,
  onMarqueeMove,
  onMarqueeEnd,
  onMarqueeCancel,
  onMoveStart,
  onMoveMove,
  onMoveEnd,
  onMoveCancel,
  transformMode = "resize",
  onRotateStart,
  onRotateMove,
  onRotateEnd,
  onRotateCancel,
  activeToolId,
  onCut,
  onActiveToolChange,
  onDrawStart,
  onDrawMove,
  onDrawEnd,
  onDrawCancel,
  onTextPlace,
  onTextCreateStart,
  onTextEditAt,
  textDraft = null,
  onTextDraftChange,
  onTextDraftCommit,
  onTextSelectionChange,
  textFramePreview = null,
  textOverflowFrames = [],
  onMeasurementCountChange,
}: SketchCanvasProps) => {
  const { width, height } = document.page;
  const editingTextId = textDraft?.id;
  useEffect(() => {
    if (!editingTextId || !onPan || !window.matchMedia("(pointer: coarse)").matches) return;
    const visible = window.visualViewport;
    if (!visible) return;
    const keepEditorVisible = () => {
      const svg = svgRef.current;
      const editor = svg?.querySelector("[data-sketch-text-editor]");
      if (!svg || !editor || window.document.activeElement !== editor) return;
      const canvas = svg.getBoundingClientRect();
      const bounds = editor.getBoundingClientRect();
      const top = Math.max(canvas.top, visible.offsetTop) + 8;
      const bottom = Math.min(canvas.bottom, visible.offsetTop + visible.height) - 56;
      if (bottom <= top) return;
      const lastTop = Math.max(top, bottom - bounds.height);
      const dy = Math.min(lastTop, Math.max(top, bounds.top)) - bounds.top;
      if (Math.abs(dy) > 1) onPan(0, dy);
    };
    visible.addEventListener("resize", keepEditorVisible);
    return () => visible.removeEventListener("resize", keepEditorVisible);
  }, [editingTextId, onPan]);
  // Re-render text when real font metrics change (font loading).
  const textMetricsVersion = useSyncExternalStore(subscribeTextMetrics, getTextMetricsVersion, () => 0);
  const isItemVisible = useMemo(() => createItemVisibilityResolver(document.items), [document.items]);
  //refs
  const svgRef = useRef<SVGSVGElement>(null);
  const cutting = activeToolId === "knife";
  const [cut, setCut] = useState<{ id: number; a: Point; b: Point; targets: string[] } | null>(null);
  if (!cutting && cut !== null) {
    setCut(null);
  }

  useEffect(() => {
    if (!cutting) return;

    const cancel = () => setCut(null);
    const escape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      cancel();
      onActiveToolChange?.("select");
    };
    window.addEventListener("keydown", escape);
    window.addEventListener("blur", cancel);
    return () => {
      window.removeEventListener("keydown", escape);
      window.removeEventListener("blur", cancel);
    };
  }, [cutting, onActiveToolChange]);

  // View-only ruler toggle (toolbar "ruler"): no Document / History change.
  const measureActive = activeToolId === "ruler";

  const [measureStart, setMeasureStart] = useState<Point | null>(null);

  const [measurePointer, setMeasurePointer] = useState<Point | null>(null);

  const [measureResults, setMeasureResults] = useState<MeasureResult[]>([]);
  const measureResult = measureResults.at(-1);

  useEffect(() => {
    onMeasurementCountChange?.(measureResults.length + (measureStart ? 1 : 0));
  }, [measureResults.length, measureStart, onMeasurementCountChange]);

  const clearMeasure = () => {
    setMeasureStart(null);
    setMeasurePointer(null);
    setMeasureResults([]);
  };

  const measureA = measureStart ?? measureResult?.a ?? null;

  const measureB = measureStart ? measurePointer : (measureResult?.b ?? null);
  const [canvasSize, setCanvasSize] = useState<{
    width: number;
    height: number;
  } | null>(null);
  useLayoutEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    let lastMeasuredSize: { width: number; height: number } | null = null;
    const measure = () => {
      const { width, height } = svg.getBoundingClientRect();
      if (
        !Number.isFinite(width) ||
        !Number.isFinite(height) ||
        width <= 0 ||
        height <= 0
      )
        return;
      if (
        lastMeasuredSize?.width === width &&
        lastMeasuredSize.height === height
      )
        return;
      const nextSize = { width, height };
      lastMeasuredSize = nextSize;
      setCanvasSize(nextSize);
      onCanvasSizeChange?.(nextSize);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(svg);
    return () => observer.disconnect();
  }, [onCanvasSizeChange]);
  const activeResizePointerRef = useRef<number | null>(null);
  const activeMovePointerRef = useRef<number | null>(null);
  const activeRotatePointerRef = useRef<number | null>(null);
  const activeDrawPointerRef = useRef<number | null>(null);
  // One ownership instance per canvas mount (Stage 39-B-2).
  const [ownership] = useState(createGestureOwnership);
  // E-41-D-1 quick pan. Movement is derived from a fixed base: the total
  // CSS-pixel offset since press (client - start); only the part not yet
  // applied is sent to ViewportStore.pan, so the store offset always equals
  // initial offset + total pointer delta (never divided by zoom).
  const panRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    appliedX: number;
    appliedY: number;
    /** E-41-D-2: event.buttons bit of the drag button (middle 4, left 1). */
    buttonsMask: number;
    initialViewport: ViewportState;
  } | null>(null);
  const [isPanning, setIsPanning] = useState(false);
  // E-41-D-2 temporary Space pan: the ref drives synchronous pointer routing,
  // the state only the cursor. The real activeToolId never changes.
  const spaceHeldRef = useRef(false);
  const [isSpacePan, setIsSpacePan] = useState(false);
  // E-41-D-2-Fix keyboard ownership: true after the last pointer-down landed
  // on the canvas, false after one landed anywhere else. Decides Space/H when
  // focus is on the document body (body is not assumed to be Sketch).
  const canvasKeyOwnerRef = useRef(false);
  const sketchKeyOwnerRef = useRef(false);
  // Set only by a valid quick-pan start; lets the matching middle auxclick
  // be suppressed without blocking middle clicks that never started a pan.
  const panAuxClickGuardRef = useRef(false);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg || !onScaleAt) return;
    const handleWheel = (event: WheelEvent) => {
      if (!Number.isFinite(event.deltaY) || event.deltaY === 0) return;
      if (ownership.getActive() !== null) {
        event.preventDefault();
        return;
      }
      const rect = svg.getBoundingClientRect();
      // scaleAt expects canvas-local CSS pixels, not document coordinates.
      const anchor = {
        x: event.clientX - rect.left,
        y: event.clientY - rect.top,
      };
      if (
        !Number.isFinite(event.clientX) ||
        !Number.isFinite(event.clientY) ||
        !Number.isFinite(rect.width) ||
        !Number.isFinite(rect.height) ||
        rect.width <= 0 ||
        rect.height <= 0 ||
        !Number.isFinite(anchor.x) ||
        !Number.isFinite(anchor.y)
      )
        return;
      if (
        anchor.x < 0 ||
        anchor.y < 0 ||
        anchor.x > rect.width ||
        anchor.y > rect.height
      )
        return;
      event.preventDefault();
      onScaleAt(event.deltaY < 0 ? ZOOM_FACTOR : 1 / ZOOM_FACTOR, anchor);
    };
    svg.addEventListener("wheel", handleWheel, { passive: false });
    return () => svg.removeEventListener("wheel", handleWheel);
  }, [onScaleAt, ownership]);

  const [activeResizeHandle, setActiveResizeHandle] =
    useState<ResizeHandle | null>(null);

  const clearResizeCursor = (pointerId: number) => {
    if (activeResizePointerRef.current !== pointerId) {
      return;
    }

    activeResizePointerRef.current = null;
    setActiveResizeHandle(null);
  };

  const [isMoving, setIsMoving] = useState(false);

  const [isRotating, setIsRotating] = useState(false);
  const [screenScale, setScreenScale] = useState(viewport.zoom);
  const selectionVisualBounds = useMemo(() => {
    if (!selectionBounds || activeToolId !== "select") return null;
    if (selectedIds === undefined) return selectionBounds;
    return getSelectionVisualBounds(document, selectedIds, screenScale);
    // Font measurement updates can change the painted bounds of text.
  }, [selectionBounds, activeToolId, selectedIds, document, screenScale, textMetricsVersion]);
  const handleFooterZoomChange = useCallback(
    (percent: number) => {
      if (!canvasSize || !Number.isFinite(percent) || percent <= 0) return;
      onZoomAt?.(percent / 100, {
        x: canvasSize.width / 2,
        y: canvasSize.height / 2,
      });
    },
    [canvasSize, onZoomAt],
  );
  const clearRotateCursor = (pointerId: number) => {
    if (activeRotatePointerRef.current !== pointerId) {
      return;
    }

    activeRotatePointerRef.current = null;
    setIsRotating(false);
  };
  const clearMoveCursor = (pointerId: number) => {
    if (activeMovePointerRef.current !== pointerId) return;

    activeMovePointerRef.current = null;
    setIsMoving(false);
  };

  // ---------------------------------------------------------------------------
  // TEMPORARY ownership bridge (39-B-2): keeps GestureOwnership in sync with
  // the legacy move/up/cancel wiring until the central router lands.
  // ---------------------------------------------------------------------------
  const cancelControllerByKind = (
    kind: CanvasGestureKind,
    pointerId: number,
  ) => {
    switch (kind) {
      case "pan":
        // Cancel only (finish keeps the guard for the pan's own auxclick).
        panAuxClickGuardRef.current = false;
        if (panRef.current?.pointerId === pointerId) {
          onViewportRestore?.(panRef.current.initialViewport);
          panRef.current = null;
          setIsPanning(false);
        }
        return;
      case "draw":
        onDrawCancel?.(pointerId);
        return;
      case "marquee":
        onMarqueeCancel?.(pointerId);
        return;
      case "move":
        onMoveCancel?.(pointerId);
        return;
      case "resize":
        onResizeCancel?.(pointerId);
        return;
      case "rotate":
        onRotateCancel?.(pointerId);
        return;
    }
  };

  const clearLegacyStateFor = (gesture: ActiveCanvasGesture) => {
    const { kind, pointerId } = gesture;
    if (kind === "pan") {
      panRef.current = null;
      setIsPanning(false);
    }
    if (kind === "draw" && activeDrawPointerRef.current === pointerId) {
      activeDrawPointerRef.current = null;
    }
    if (kind === "move") clearMoveCursor(pointerId);
    if (kind === "resize") clearResizeCursor(pointerId);
    if (kind === "rotate") clearRotateCursor(pointerId);
  };

  /** 39-B-4 central cancellation: only the owner is cancelled (see
   *  routeOwnedCancel for order and stale-lostcapture handling). */
  const cancelOwned = (pointerId?: number, captureStillHeld = false) =>
    routeOwnedCancel(
      ownership,
      { pointerId, captureStillHeld },
      cancelControllerByKind,
      (g) => {
        try {
          clearLegacyStateFor(g);
        } finally {
          releaseCaptureSafely(svgRef.current, g.pointerId);
        }
      },
    );

  /** E-41-D-1-Fix: shared cleanup for a pan FINISH (pointerup, middle
   *  released during move, unexpected lostpointercapture). Never restores
   *  the viewport; used through finishOwnedPan, which releases ownership
   *  first so the capture release below is a no-op lostpointercapture. */
  const finishPanCleanup =
    (svg: SVGSVGElement | null, pointerId: number) => () => {
      try {
        clearLegacyStateFor({ kind: "pan", pointerId });
      } finally {
        releaseCaptureSafely(svg, pointerId);
      }
    };

  const latestCancelOwnedRef = useRef(cancelOwned);
  useEffect(() => {
    latestCancelOwnedRef.current = cancelOwned;
  });
  const touchNavigation = useTouchNavigation({
    viewport,
    setViewport: onViewportRestore,
    activeToolId,
    cancelEditing: () => {
      setCut(null);
      const gesture = ownership.getActive();
      // A hand drag keeps its current viewport when the second finger joins.
      if (gesture?.kind === "pan") {
        finishOwnedPan(ownership, gesture.pointerId, finishPanCleanup(svgRef.current, gesture.pointerId));
      } else {
        latestCancelOwnedRef.current();
      }
      setMeasureStart(null);
      setMeasurePointer(null);
    },
  });
  useImperativeHandle(ref, () => ({
    isGestureActive: () => ownership.getActive() !== null || touchNavigation.isActive(),
    endGestureForClear() {
      touchNavigation.reset();
      clearMeasure();
      if (measureActive) onActiveToolChange?.("select");
      const gesture = ownership.getActive();
      if (gesture?.kind === "pan") {
        finishOwnedPan(
          ownership,
          gesture.pointerId,
          finishPanCleanup(svgRef.current, gesture.pointerId),
        );
      } else if (gesture) {
        latestCancelOwnedRef.current();
      }
    },
  }));

  /** E-41-D-2: the ONE pan start shared by middle-button quick pan,
   *  Space + left and Hand + left (E-41-D-1 begin + capture + rollback).
   *  Returns true only after pointer capture succeeded; on failure the
   *  rollback cancelled the pan (central cancel path). Movement, finish and
   *  cancel are the same for every route. */
  const startPan = (
    event: ReactPointerEvent<Element>,
    svg: SVGSVGElement,
    route: PanStartRoute,
  ): boolean => {
    if (
      !onPan ||
      !onViewportRestore ||
      !Number.isFinite(event.clientX) ||
      !Number.isFinite(event.clientY)
    )
      return false;
    const pointerId = event.pointerId;
    const started = beginOwnedGesture(
      ownership,
      "pan",
      pointerId,
      () => {
        panRef.current = {
          pointerId,
          startX: event.clientX,
          startY: event.clientY,
          appliedX: 0,
          appliedY: 0,
          buttonsMask: panButtonsMask(route),
          initialViewport: { ...viewport },
        };
        return true;
      },
      cancelControllerByKind,
    );
    if (!started) return false;
    if (
      !captureOrRollback(
        ownership,
        { kind: "pan", pointerId },
        () => svg.setPointerCapture(pointerId),
        cancelControllerByKind,
      )
    ) {
      return false;
    }
    // Successful start only: no browser autoscroll / focus change / text
    // selection for the press that owns the pan.
    event.preventDefault();
    setIsPanning(true);
    return true;
  };

  const handlePointerDown = (event: ReactPointerEvent<SVGSVGElement>) => {
    if (event.pointerType === "touch" && !event.isPrimary) return;
    panAuxClickGuardRef.current = false;
    // Priority: middle > Space + left > Hand + left > normal tool path.
    // A busy ownership rejects every pan start (no fall-through).
    const panRoute = resolvePanStartRoute({
      button: event.button,
      spaceHeld: spaceHeldRef.current,
      activeToolId,
    });
    if (panRoute) {
      // The auxclick guard belongs to the middle-button pan only.
      if (
        startPan(event, event.currentTarget, panRoute) &&
        panRoute === "middle"
      ) {
        panAuxClickGuardRef.current = true;
      }
      return;
    }
    if (event.button !== 0) {
      return;
    }

    const point = clientPointToDocument(event.currentTarget, {
      x: event.clientX,
      y: event.clientY,
    });

    if (!point) {
      return;
    }
    if (cutting) {
      if (ownership.getActive() || cut) return;
      if(textDraft){onTextDraftCommit?.();return;}
      event.preventDefault();
      event.currentTarget.setPointerCapture(event.pointerId);
      setCut({id:event.pointerId,a:point,b:point,targets:[...(selectedIds ?? [])]});
      return;
    }
    if (measureActive) {
      if (ownership.getActive()) return;

      event.preventDefault();
      event.stopPropagation();

      if (!measureStart) {
        setMeasureStart(point);
        setMeasurePointer(null);
      } else {
        setMeasureResults((results) => [...results, { a: measureStart, b: point }]);

        setMeasureStart(null);
        setMeasurePointer(null);
      }

      return;
    }

    const svg = event.currentTarget;
    const pointerId = event.pointerId;
    // Zoom-independent thresholds: 4 CSS px converted to document units.
    const documentUnitsPerCssPixel = getDocumentUnitsPerCssPixel(svg);
    // Scalar screen geometry requires a uniform, invertible screen transform.
    if (documentUnitsPerCssPixel === null) return;

    // Stage 40-D: a press on the canvas ends an open text edit first
    // (DesignNext: selection / tool changes exit edit mode). Blur alone
    // never does, so the color panel can keep the text range.
    if (textDraft && ownership.getActive() === null) {
      onTextDraftCommit?.();
      onActiveToolChange?.("select");
      // Consume this press so routing cannot create another text or clear selection.
      event.preventDefault();
      return;
    }
    // Ctrl+Click: select a group member directly.
    // Do not start Move or Marquee for this press.
    if (
      activeToolId === "select" &&
      (event.ctrlKey || event.metaKey || (event.altKey && hitTestDocument(document, point, viewport.zoom))) &&
      ownership.getActive() === null
    ) {
      onDocumentPointerDown?.(point, event.shiftKey, event.ctrlKey || event.metaKey, event.altKey);
      event.preventDefault();
      return;
    }

    const groupId = !event.shiftKey && !event.altKey && onMoveStart
      ? groupDragTarget(document, selectedIds, selectionVisualBounds, point, viewport.zoom)
      : undefined;
    if (multiSelect && activeToolId === "select" && event.pointerType === "touch") {
      const hit = hitTestDocument(document, point, viewport.zoom);
      // Keep tapping shapes to toggle them, but allow dragging from a gap.
      if (hit || groupId === undefined || ownership.getActive()) {
        if (hit && !ownership.getActive()) onDocumentPointerDown?.(point, true);
        event.preventDefault();
        return;
      }
    }
    const result = routeCanvasPointerDown({
      ownership,
      pointerId,
      activeToolId,
      isShapeDrawTool: isShapeDrawToolId(activeToolId),
      shiftKey: event.shiftKey,
      placeText: onTextPlace ? () => onTextPlace(point) === true : undefined,
      editTextAt: onTextEditAt ? () => onTextEditAt(point) === true : undefined,
      startText: onTextCreateStart
        ? () =>
            onTextCreateStart(point, pointerId, documentUnitsPerCssPixel) ===
            true
        : undefined,
      startDraw: () =>
        onDrawStart?.(point, pointerId, documentUnitsPerCssPixel) === true,
      startMarquee: () =>
        groupId === undefined &&
        onMarqueeStart?.(
          point,
          pointerId,
          event.shiftKey,
          event.altKey,
          documentUnitsPerCssPixel,
        ) === true,
      startMove: () =>
        onMoveStart?.(point, pointerId, documentUnitsPerCssPixel, groupId) === true,
      selectClick: () => onDocumentPointerDown?.(point, event.shiftKey),
      cancel: cancelControllerByKind,
    });

    if (result.type === "text") {
      // Keep focus in the new inline editor (no mousedown focus change).
      event.preventDefault();
      return;
    }

    if (result.type !== "started") {
      return;
    }

    // Capture only after a successful start; roll back on failure.
    if (
      !captureOrRollback(
        ownership,
        result,
        () => svg.setPointerCapture(pointerId),
        cancelControllerByKind,
      )
    ) {
      return;
    }

    if (event.pointerType === "touch") event.preventDefault();

    if (result.kind === "draw") {
      activeDrawPointerRef.current = pointerId;
      event.preventDefault();
    } else if (result.kind === "move") {
      activeMovePointerRef.current = pointerId;
      setIsMoving(true);
    }
  };

  // E-41-D-2: temporary Space pan + H (Hand) shortcut. Capture-phase window
  // listeners while mounted. Typing surfaces (inputs, the Sketch text editor),
  // focused controls (buttons, tabs, ...) and targets outside the Sketch page
  // keep native behaviour (E-41-D-2-Fix). Space never
  // changes the real tool; releasing it never ends a running pan.
  const latestKeyToolRef = useRef({
    activeToolId,
    onActiveToolChange,
    onDeleteSelection,
    onSelectAll,

    onAlignSelection,

    onCommand,
    onNudge,
    onConvertOutline,
    onGroupSelection,
    onCopySelection,
    onPasteSelection,
    onDuplicateSelection,
  });

  useEffect(() => {
    latestKeyToolRef.current = {
      activeToolId,
      onActiveToolChange,
      onDeleteSelection,
      onSelectAll,

      onAlignSelection,

      onCommand,
      onNudge,
      onConvertOutline,
      onGroupSelection,
      onCopySelection,
      onPasteSelection,
      onDuplicateSelection,
    };
  });
  // E-41-E-1: Fit to Page never runs during an owned gesture (move, resize,
  // rotate, draw, marquee, pan); it changes only the viewport, not the tool.
  const latestFitToPageRef = useRef(onFitToPage);
  useEffect(() => {
    latestFitToPageRef.current = onFitToPage;
  });
  const requestFitToPage = useCallback(() => {
    if (ownership.getActive() !== null) return;
    latestFitToPageRef.current?.();
  }, [ownership]);
  useEffect(() => {
    const isDocumentLevel = (node: EventTarget | Element | null) => {
      const doc = window.document;
      return (
        node === null ||
        node === window ||
        node === doc ||
        node === doc.body ||
        node === doc.documentElement
      );
    };
    const isInCanvas = (node: EventTarget | Element | null) => {
      const svg = svgRef.current;
      return svg !== null && node instanceof Node && svg.contains(node);
    };
    const isInSketch = (target: EventTarget | null) => {
      if (isDocumentLevel(target)) {
        return true;
      }
      const svg = svgRef.current;
      const root =
        svg?.closest("[data-sketch-root]") ?? svg?.parentElement ?? null;
      return root !== null && target instanceof Node && root.contains(target);
    };
    let pointerClient: Point | null = null;
    const trackPointer = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      pointerClient = { x: event.clientX, y: event.clientY };
    };
    const clearPointer = () => {
      pointerClient = null;
    };
    const handlePointerOut = (event: PointerEvent) => {
      if (event.relatedTarget === null) clearPointer();
    };
    const pasteAtPointer = () => {
      const svg = svgRef.current;
      const target = svg ? resolvePasteTarget(svg, pointerClient) : null;
      return target
        ? latestKeyToolRef.current.onPasteSelection?.(target)
        : false;
    };
    const clearSpace = () => {
      if (!spaceHeldRef.current) return;
      spaceHeldRef.current = false;
      setIsSpacePan(false);
    };
    // A pointer-down on the canvas takes keyboard ownership; anywhere else
    // drops it. A press on the canvas also moves focus off a focused
    // (non-typing) control, as a native click would, even when the pan /
    // draw / resize start prevented the default focus change.
    const handlePointerDownOwnership = (event: PointerEvent) => {
      trackPointer(event);
      const inCanvas = isInCanvas(event.target);
      canvasKeyOwnerRef.current = inCanvas;
      sketchKeyOwnerRef.current =
        !isDocumentLevel(event.target) && isInSketch(event.target);
      if (!inCanvas || (event.button !== 0 && event.button !== 1)) return;
      const active = window.document.activeElement;
      if (
        active instanceof HTMLElement &&
        !isDocumentLevel(active) &&
        !isInCanvas(active) &&
        isInteractiveKeyTarget(active) &&
        !isEditableKeyTarget(active)
      ) {
        active.blur();
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      const active = window.document.activeElement;

      const sketchOwnsClipboardKeys =
        isInSketch(event.target) &&
        isInSketch(active) &&
        (sketchKeyOwnerRef.current ||
          !isDocumentLevel(event.target) ||
          !isDocumentLevel(active));

      if (
        shouldSelectAllCanvasItems(
          event,
          active,
          sketchOwnsClipboardKeys,
          ownership.getActive() !== null,
        )
      ) {
        if (latestKeyToolRef.current.onSelectAll?.()) {
          event.preventDefault();
          event.stopPropagation();
        }
        return;
      }

      const code = shortcutCode(event);
      if (sketchOwnsClipboardKeys && !event.defaultPrevented && !event.isComposing &&
          ownership.getActive() === null && !isInteractiveKeyTarget(active) &&
          !isInteractiveKeyTarget(event.target) && !isEditableKeyTarget(active) &&
          !isEditableKeyTarget(event.target) &&
          !window.document.querySelector('[role="dialog"][aria-modal="true"], [role="alertdialog"], dialog[open]')) {
        const delta = nudgeMm(event);
        const action = designShortcut(event);
        if (delta || action) {
          const handlers = latestKeyToolRef.current;
          const handled = delta ? handlers.onNudge?.(delta) :
            action && (event.repeat || handlers.onCommand?.(action));
          if (handled) {
            event.preventDefault();
            event.stopPropagation();
          }
          return;
        }
      }
      const outline = code === "KeyQ" && event.shiftKey;
      const group = code === "KeyU" || (code === "KeyG" && !event.shiftKey);
      if ((outline || group) &&
          (event.ctrlKey || event.metaKey) && !event.altKey &&
          !event.isComposing && !event.repeat && !event.defaultPrevented &&
          sketchOwnsClipboardKeys && ownership.getActive() === null &&
          !isInteractiveKeyTarget(event.target) && !isInteractiveKeyTarget(active) &&
          !(event.target instanceof Element && event.target.closest('[role="dialog"], [role="alertdialog"], dialog'))) {
        event.preventDefault();
        event.stopPropagation();
        if (outline) latestKeyToolRef.current.onConvertOutline?.();
        else latestKeyToolRef.current.onGroupSelection?.(code === "KeyU", event.shiftKey);
        return;
      }
      const alignment = alignmentCommands.find(command => code === "Key" + command.key);
      if (alignment && sketchOwnsClipboardKeys &&
          (ownership.getActive() === null || (ownership.getActive()?.kind === "move" && alignment.id !== "page")) &&
          !event.defaultPrevented && !event.isComposing && !event.repeat &&
          !event.ctrlKey && !event.metaKey && !event.altKey && !event.shiftKey &&
          !isInteractiveKeyTarget(event.target) && !isInteractiveKeyTarget(active) &&
          !(event.target instanceof Element && event.target.closest('[role="dialog"], [role="alertdialog"], dialog'))) {
        const svg = svgRef.current;
        const pointer = svg && pointerClient && !ownership.getActive() &&
          svg.contains(svg.ownerDocument.elementFromPoint(pointerClient.x, pointerClient.y))
          ? clientPointToDocument(svg, pointerClient) ?? undefined
          : undefined;
        if (latestKeyToolRef.current.onAlignSelection?.(alignment.id, pointer)) {
          event.preventDefault();
          event.stopPropagation();
        }
        return;
      }

      const shortcut = resolveClipboardShortcut(
        event,
        active,
        sketchOwnsClipboardKeys,
        ownership.getActive() !== null,
      );

      if (shortcut !== null) {
        const callbacks = latestKeyToolRef.current;

        const handled =
          shortcut === "copy"
            ? callbacks.onCopySelection?.()
            : shortcut === "paste"
              ? pasteAtPointer()
              : callbacks.onDuplicateSelection?.();

        if (handled) {
          event.preventDefault();
          event.stopPropagation();
        }

        return;
      }

      if (event.key === "Delete") {
        const sketchOwnsKeys =
          isInSketch(event.target) &&
          isInSketch(active) &&
          (sketchKeyOwnerRef.current ||
            !isDocumentLevel(event.target) ||
            !isDocumentLevel(active));
        if (
          shouldDeleteCanvasSelection(
            event,
            active,
            sketchOwnsKeys,
            ownership.getActive() !== null,
          ) &&
          latestKeyToolRef.current.onDeleteSelection?.()
        ) {
          event.preventDefault();
          event.stopPropagation();
        }
        return;
      }
      // Typing surfaces and focused controls (target or focused element)
      // keep their native Space / H / Enter behaviour.
      const editable =
        isEditableKeyTarget(event.target) || isEditableKeyTarget(active);
      const interactive =
        isInteractiveKeyTarget(event.target) || isInteractiveKeyTarget(active);
      const inSketch =
        isInSketch(event.target) &&
        canvasOwnsKeyEvent({
          targetDocumentLevel: isDocumentLevel(event.target),
          targetInCanvas: isInCanvas(event.target),
          activeDocumentLevel: isDocumentLevel(active),
          activeInCanvas: isInCanvas(active),
          canvasInteracted: canvasKeyOwnerRef.current,
        });
      const space = resolveSpaceKeyDown({
        code,
        repeat: event.repeat,
        held: spaceHeldRef.current,
        editable,
        interactive,
        inSketch,
        ctrlKey: event.ctrlKey,
        altKey: event.altKey,
        metaKey: event.metaKey,
      });
      if (space !== "ignore") {
        // The pan key never scrolls the page or activates a focused control.
        event.preventDefault();
        event.stopPropagation();
        if (space === "enter") {
          spaceHeldRef.current = true;
          setIsSpacePan(true);
        }
        return;
      }
      const { activeToolId: tool, onActiveToolChange: selectTool } =
        latestKeyToolRef.current;
      if (
        selectTool &&
        shouldSelectHandOnKey({
          code,
          repeat: event.repeat,
          ctrlKey: event.ctrlKey,
          metaKey: event.metaKey,
          altKey: event.altKey,
          shiftKey: event.shiftKey,
          editable,
          interactive,
          inSketch,
          activeToolId: tool,
          gestureActive: ownership.getActive() !== null || touchNavigation.isActive(),
        })
      ) {
        event.preventDefault();
        selectTool("hand");
        return;
      }
      if (
        shouldFitPageOnKey({
          code,
          repeat: event.repeat,
          ctrlKey: event.ctrlKey,
          metaKey: event.metaKey,
          altKey: event.altKey,
          shiftKey: event.shiftKey,
          editable,
          interactive,
          inSketch,
          gestureActive: ownership.getActive() !== null || touchNavigation.isActive(),
        })
      ) {
        event.preventDefault();
        requestFitToPage();
      }
    };
    const handleKeyUp = (event: KeyboardEvent) => {
      if (shortcutCode(event) !== "Space" || !spaceHeldRef.current) return;
      clearSpace();
      event.preventDefault();
      event.stopPropagation();
    };
    window.addEventListener("pointermove", trackPointer, true);
    window.addEventListener("pointerout", handlePointerOut, true);
    window.addEventListener("blur", clearPointer);
    window.addEventListener("pointerdown", handlePointerDownOwnership, true);
    window.addEventListener("keydown", handleKeyDown, true);
    window.addEventListener("keyup", handleKeyUp, true);
    window.addEventListener("blur", clearSpace);
    return () => {
      window.removeEventListener(
        "pointerdown",
        handlePointerDownOwnership,
        true,
      );
      window.removeEventListener("pointermove", trackPointer, true);
      window.removeEventListener("pointerout", handlePointerOut, true);
      window.removeEventListener("blur", clearPointer);
      window.removeEventListener("keydown", handleKeyDown, true);
      window.removeEventListener("keyup", handleKeyUp, true);
      window.removeEventListener("blur", clearSpace);
      spaceHeldRef.current = false;
    };
  }, [ownership, requestFitToPage]);

  // Pan cancellation must precede focused text/tool Escape handlers.
  useEffect(() => {
    if (!isPanning) return;
    const cancel = () => latestCancelOwnedRef.current();
    const escape = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || ownership.getActive()?.kind !== "pan")
        return;
      cancel();
      event.preventDefault();
      event.stopImmediatePropagation();
    };
    window.addEventListener("keydown", escape, true);
    window.addEventListener("blur", cancel);
    return () => {
      window.removeEventListener("keydown", escape, true);
      window.removeEventListener("blur", cancel);
    };
  }, [isPanning, ownership]);

  // 39-B-4: single Escape cancellation path. Owner-only; per-kind editable
  // target guard matches the pre-B-2 Canvas/Workspace Escape contract.
  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      const owner = ownership.getActive();
      if (!owner) return;
      if (
        !shouldCancelOwnerOnEscape(
          owner.kind,
          isTextEditingEscapeTarget(event.target),
        )
      )
        return;
      if (latestCancelOwnedRef.current()) {
        event.preventDefault();
      }
    };

    window.addEventListener("keydown", handleEscape);

    return () => {
      window.removeEventListener("keydown", handleEscape);
    };
  }, [ownership]);

  const updateScreenScale = useCallback(() => {
    const svg = svgRef.current;
    if (!svg) return;

    const unitsPerCssPixel = getDocumentUnitsPerCssPixel(svg);
    if (unitsPerCssPixel === null) return;
    const nextScale = 1 / unitsPerCssPixel;
    setScreenScale((previous) =>
      Math.abs(previous - nextScale) < 0.000001 ? previous : nextScale,
    );
  }, []);

  useEffect(() => {
    updateScreenScale();
  }, [canvasSize, viewport.zoom, updateScreenScale]);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const observer = new ResizeObserver(updateScreenScale);
    observer.observe(svg);
    return () => observer.disconnect();
  }, [updateScreenScale]);

  // Any real tool change cancels an active gesture (central path).
  // Every gesture is started under exactly one tool (draw: rectangle,
  // others: select), so a different tool can never keep owning it.
  const previousToolRef = useRef(activeToolId);
  useEffect(() => {
    if (!measureActive) return;

    const handleMeasureEscape = (event: KeyboardEvent) => {
      if (
        event.key !== "Escape" ||
        ownership.getActive() ||
        isEditableKeyTarget(event.target)
      ) {
        return;
      }

      event.preventDefault();
      event.stopImmediatePropagation();

      if (measureStart) {
        setMeasureStart(null);
        setMeasurePointer(null);
      } else {
        onActiveToolChange?.("select");
        setMeasurePointer(null);
      }
    };

    window.addEventListener("keydown", handleMeasureEscape, true);

    return () => {
      window.removeEventListener("keydown", handleMeasureEscape, true);
    };
  }, [measureActive, measureStart, ownership, onActiveToolChange]);
  useEffect(() => {
    if (previousToolRef.current === activeToolId) return;

    previousToolRef.current = activeToolId;
    setMeasureStart(null);
    setMeasurePointer(null);
    latestCancelOwnedRef.current();
  }, [activeToolId]);
  // Unmount cancels any owned gesture (central path).
  useEffect(() => {
    const auxClickGuard = panAuxClickGuardRef;
    return () => {
      latestCancelOwnedRef.current();
      auxClickGuard.current = false;
    };
  }, []);
  const [arrangeMenu, setArrangeMenu] = useState<{ x: number; y: number } | null>(null);
  const coverageItem = textDraft ?? document.items.find(item => item.type === "text" && selectedIds?.includes(item.id));
  const toggleMeasure = () => {
    if (measureActive) {
      onActiveToolChange?.("select");
      setMeasureStart(null);
      setMeasurePointer(null);
      return;
    }
    latestCancelOwnedRef.current();
    if (textDraft) {
      onTextDraftCommit?.();
    }
    onActiveToolChange?.("ruler");
  };
  return (
    <div className="flex h-full w-full flex-col items-center justify-center overflow-hidden">
      <div className="w-full shrink-0 xl:hidden">
        <SketchCanvasToolbar
          activeToolId={activeToolId}
          pageOrientation={width >= height ? "landscape" : "portrait"}
          onPageOrientationChange={onPageOrientationChange}
          onImportSvg={onImportSvg}
          onOpenSvg={onOpenSvg}
          displayUnit={document.displayUnit}
          onUnitChange={onUnitChange}
          onToolChange={(toolId) => {
            onActiveToolChange?.("select");
            setMeasureStart(null);
            setMeasurePointer(null);
            onActiveToolChange?.(toolId);
          }}
          measureActive={measureActive}
          onToggleMeasure={toggleMeasure}
        />
      </div>
      <div className="relative flex min-h-0 w-full flex-1 overflow-hidden">
        <svg
          ref={svgRef}
          xmlns="http://www.w3.org/2000/svg"
          viewBox={`${-viewport.offsetX / viewport.zoom} ${-viewport.offsetY / viewport.zoom} ${(canvasSize?.width ?? width) / viewport.zoom} ${(canvasSize?.height ?? height) / viewport.zoom}`}
          width="100%"
          height="100%"
          preserveAspectRatio="xMinYMin meet"
          data-active-tool={activeToolId}
          className="bg-[#fff] min-h-0 w-full flex-1"
          {...touchNavigation.handlers}
          onContextMenu={(event) => {
            if (!arrangeItems || textDraft || ownership.getActive()) return;
            const point = clientPointToDocument(event.currentTarget, { x: event.clientX, y: event.clientY });
            if (!point) return;
            const hit = hitTestDocument(document, point, viewport.zoom);
            if (!hit) return;
            event.preventDefault();
            const rootId = getOutermostGroupId(document.items, hit.id);
            if (!selectedIds.includes(hit.id) && !selectedIds.includes(rootId)) {
              onDocumentPointerDown?.(point, false);
            }
            setArrangeMenu({ x: event.clientX, y: event.clientY });
          }}
          onPointerDown={handlePointerDown}
          onMouseDown={(event) => {
            // Compat mousedown of a started quick pan: block autoscroll.
            if (event.button === 1 && ownership.getActive()?.kind === "pan") {
              event.preventDefault();
            }
          }}
          onAuxClick={(event) => {
            if (event.button !== 1 || !panAuxClickGuardRef.current) return;
            panAuxClickGuardRef.current = false;
            event.preventDefault();
          }}
          onDoubleClick={(event) => {
            // Stage 40-D: double click on text (Select tool) enters edit mode
            // (DesignNext status "double-click to edit text").
            if (
              measureActive ||
              activeToolId !== "select" ||
              ownership.getActive() !== null ||
              spaceHeldRef.current
            )
              return;
            const point = clientPointToDocument(event.currentTarget, {
              x: event.clientX,
              y: event.clientY,
            });
            if (point && onTextEditAt?.(point)) event.preventDefault();
          }}
          shapeRendering="geometricPrecision"
          style={{
            // Keep the browser from taking over a finger drag and cancelling it.
            touchAction: "none",
            userSelect: "none",
            cursor: isPanning
              ? "grabbing"
              : (measureActive || cutting) && !isSpacePan
                ? "crosshair"
                : isSpacePan || activeToolId === "hand"
                  ? "grab"
                  : activeToolId === "text"
                    ? "text"
                    : isShapeDrawToolId(activeToolId)
                      ? "crosshair"
                      : activeToolId !== "select"
                        ? "default"
                        : isRotating
                          ? "grabbing"
                          : (getResizeCursor(activeResizeHandle) ??
                            (isMoving ? "grabbing" : "default")),
          }}
          onPointerMove={(event) => {
            if (cut?.id === event.pointerId) {
              const point = clientPointToDocument(event.currentTarget,{x:event.clientX,y:event.clientY});
              if (point) setCut({...cut,b:knifeEnd(cut.a,point,event.shiftKey)});
              return;
            }
            const pointerId = event.pointerId;
            if (ownership.isOwner("pan", pointerId)) {
              const pan = panRef.current;
              if (!pan) return;
              if ((event.buttons & pan.buttonsMask) === 0) {
                // Drag button released without a pointerup: finish, keep viewport.
                finishOwnedPan(
                  ownership,
                  pointerId,
                  finishPanCleanup(event.currentTarget, pointerId),
                );
                return;
              }
              if (
                !Number.isFinite(event.clientX) ||
                !Number.isFinite(event.clientY)
              )
                return;
              event.preventDefault();
              const totalX = event.clientX - pan.startX;
              const totalY = event.clientY - pan.startY;
              const dx = totalX - pan.appliedX;
              const dy = totalY - pan.appliedY;
              if (dx === 0 && dy === 0) return;
              onPan?.(dx, dy);
              pan.appliedX = totalX;
              pan.appliedY = totalY;
              return;
            }
            if (measureActive && !ownership.getActive()) {
              const point = clientPointToDocument(event.currentTarget, {
                x: event.clientX,
                y: event.clientY,
              });

              if (point) {
                setMeasurePointer(point);
              }

              return;
            }
            // 39-B-3: only the owner of this pointer continues a gesture.
            if (!getOwnerFor(ownership, pointerId)) return;

            const point = clientPointToDocument(event.currentTarget, {
              x: event.clientX,
              y: event.clientY,
            });

            if (!point) return;

            const modifiers = {
              shiftKey: event.shiftKey,
              altKey: event.altKey,
            };
            routeOwnedPointerMove(ownership, pointerId, {
              pan: () => {},
              draw: () => onDrawMove?.(pointerId, point),
              marquee: () => onMarqueeMove?.(pointerId, point),
              move: () => onMoveMove?.(pointerId, point),
              resize: () => onResizeMove?.(pointerId, point, modifiers),
              rotate: () => onRotateMove?.(pointerId, point),
            });
          }}
          onPointerUp={(event) => {
            if (cut?.id === event.pointerId) {
              const point = clientPointToDocument(event.currentTarget,{x:event.clientX,y:event.clientY});
              setCut(null); if(point && cutting) onCut?.(cut.a,knifeEnd(cut.a,point,event.shiftKey),cut.targets);
              return;
            }
            const svg = event.currentTarget;
            const pointerId = event.pointerId;
            // Quick pan pointerup: finish keeping the new viewport.
            if (
              finishOwnedPan(
                ownership,
                pointerId,
                finishPanCleanup(svg, pointerId),
              )
            )
              return;

            const point = clientPointToDocument(svg, {
              x: event.clientX,
              y: event.clientY,
            });

            const owner = getOwnerFor(ownership, pointerId);

            // Ctrl+click selects without starting a drag. Keep the tool cursor.
            if (!owner) return;

            const modifiers = {
              shiftKey: event.shiftKey,
              altKey: event.altKey,
            };
            // 39-B-3: finish ONLY the owner controller (cancel when the point
            // cannot be projected, as before). Then cleanup: legacy refs/cursor,
            // ownership released, capture released (see routeOwnedPointerUp).
            routeOwnedPointerUp(
              ownership,
              pointerId,
              {
                pan: () => {},
                draw: () => {
                  activeDrawPointerRef.current = null;
                  if (point) onDrawEnd?.(pointerId, point);
                  else onDrawCancel?.(pointerId);
                },
                marquee: () =>
                  point
                    ? onMarqueeEnd?.(pointerId, point)
                    : onMarqueeCancel?.(pointerId),
                move: () =>
                  point
                    ? onMoveEnd?.(pointerId, point)
                    : onMoveCancel?.(pointerId),
                resize: () =>
                  point
                    ? onResizeEnd?.(pointerId, point, modifiers)
                    : onResizeCancel?.(pointerId),
                rotate: () =>
                  point
                    ? onRotateEnd?.(pointerId, point)
                    : onRotateCancel?.(pointerId),
              },
              cancelControllerByKind,
              (owned) => {
                clearLegacyStateFor(owned);
                releaseCaptureSafely(svg, pointerId);
              },
            );
          }}

          onPointerCancel={(event) => {
            if(cut?.id===event.pointerId)setCut(null);
            // 39-B-4: only the owner of this pointer is cancelled.
            cancelOwned(event.pointerId);
          }}
          onLostPointerCapture={(event) => {
            // 39-B-4: a lostpointercapture while the svg still holds capture
            // for this pointer is stale (a newer gesture re-captured it).
            // After an intentional release ownership is already empty → no-op.
            const svg = event.currentTarget;
            const pointerId = event.pointerId;
            const captureStillHeld = svg.hasPointerCapture(pointerId);
            if(!captureStillHeld && cut?.id===pointerId)setCut(null);
            // E-41-D-1-Fix: an owned pan that loses capture unexpectedly is
            // FINISHED keeping the last viewport (stale events are ignored);
            // every other gesture keeps the central cancel path below.
            if (
              routePanLostPointerCapture(
                ownership,
                { pointerId, captureStillHeld },
                finishPanCleanup(svg, pointerId),
              ) !== "not-pan"
            )
              return;
            cancelOwned(pointerId, captureStillHeld);
          }}
          onPointerLeave={() => {
            if (
              activeRotatePointerRef.current === null &&
              activeMovePointerRef.current === null &&
              activeResizePointerRef.current === null
            ) {
              setMeasurePointer(null);
            }
          }}
        >
          <rect
            data-canvas-surface=""
            x={-viewport.offsetX / viewport.zoom}
            y={-viewport.offsetY / viewport.zoom}
            width={(canvasSize?.width ?? width) / viewport.zoom}
            height={(canvasSize?.height ?? height) / viewport.zoom}
            fill="white"
            pointerEvents="all"
          />
          <rect
            data-drawing-page=""
            x={0}
            y={0}
            width={width}
            height={height}
            fill="white"
            stroke="#cbd5e1"
            strokeWidth={1}
            vectorEffect="non-scaling-stroke"
            pointerEvents="none"
            className="[@media(pointer:fine)]:[filter:drop-shadow(0_2px_4px_rgb(0_0_0_/_0.15))]"
          />
          {(rotationOriginalDocument ?? document).items.map((item) =>
            !isItemVisible(item.id)
              ? null
              : textDraft && item.id === textDraft.id
                ? null
                : (
                    <CanvasItem
                      key={item.id}
                      item={item}
                      zoom={getCanvasItemZoom(item, viewport.zoom)}
                      textMetricsVersion={item.type === "text" ? textMetricsVersion : 0}
                    />
                  ),
          )}
          {rotationOriginalDocument && (
            <g data-rotation-preview pointerEvents="none" className={rotationPreviewStyles.preview}>
              {getRenderableSelectionIds(document.items, selectedIds ?? []).map(id => {
                const item = document.items.find(candidate => candidate.id === id);
                return item && isItemVisible(id) ? <CanvasItem key={id} item={item} zoom={getCanvasItemZoom(item, viewport.zoom)} textMetricsVersion={textMetricsVersion} /> : null;
              })}
            </g>
          )}
          {textDraft && (
            <SketchTextEditor
              draft={textDraft}
              zoom={viewport.zoom}
              onChange={(text) => onTextDraftChange?.(text)}
              onCommit={() => onTextDraftCommit?.()}
              onSelectionChange={onTextSelectionChange}
            />
          )}
          {textOverflowFrames.map((frame) => {
            const { a, b, c, d, e, f } = frame.transform;
            return (
              <g
                key={frame.id}
                data-sketch-text-overflow={frame.id}
                transform={`matrix(${a} ${b} ${c} ${d} ${e} ${f})`}
                pointerEvents="none"
              >
                <rect
                  x={0}
                  y={0}
                  width={frame.width}
                  height={frame.height}
                  fill="none"
                  stroke="#E5484D"
                  strokeWidth={1}
                  strokeDasharray="4 3"
                  vectorEffect="non-scaling-stroke"
                />
                <path
                  d={`M ${frame.width / 2 - 5} ${frame.height} L ${frame.width / 2 + 5} ${frame.height} L ${frame.width / 2} ${frame.height + 7} Z`}
                  fill="#E5484D"
                />
              </g>
            );
          })}
          {textFramePreview && (
            <rect
              data-sketch-text-frame-preview
              x={textFramePreview.x}
              y={textFramePreview.y}
              width={textFramePreview.width}
              height={textFramePreview.height}
              fill="none"
              stroke="#0C9E9E"
              strokeWidth={1}
              strokeDasharray="4 3"
              vectorEffect="non-scaling-stroke"
              pointerEvents="none"
            />
          )}
          <SelectionBoundsOverlay
            bounds={measureActive || cutting ? null : selectionVisualBounds}
            pivot={rotationPivot}
            onHandlePointerDown={(handle, event) => {
              const svg = event.currentTarget.ownerSVGElement;
              if (!svg) return;
              // E-41-D-2: Space + drag on a handle pans (never resizes).
              // E-41-D-2-Fix: so does Hand (defensive: handles render in Select only).
              if (spaceHeldRef.current || activeToolId === "hand") {
                startPan(event, svg, spaceHeldRef.current ? "space" : "hand");
                return;
              }
              const pointerId = event.pointerId;
              const started = beginOwnedGesture(
                ownership,
                "resize",
                pointerId,
                () => {
                  const point = clientPointToDocument(svg, {
                    x: event.clientX,
                    y: event.clientY,
                  });
                  return (
                    !!point &&
                    onResizeStart?.(handle, pointerId, point, screenScale) ===
                      true
                  );
                },
                cancelControllerByKind,
              );
              if (!started) return;

              event.preventDefault();

              if (
                !captureOrRollback(
                  ownership,
                  { kind: "resize", pointerId },
                  () => svg.setPointerCapture(pointerId),
                  cancelControllerByKind,
                )
              ) {
                return;
              }

              activeResizePointerRef.current = pointerId;

              setActiveResizeHandle(handle);
            }}
            mode={transformMode}
            panMode={isPanning || isSpacePan || activeToolId === "hand"}

            onRotationHandlePointerDown={(event) => {
              const svg = event.currentTarget.ownerSVGElement;

              if (!svg) return;
              // E-41-D-2: Space + drag on the rotation handle pans (Hand too).
              if (spaceHeldRef.current || activeToolId === "hand") {
                startPan(event, svg, spaceHeldRef.current ? "space" : "hand");
                return;
              }

              const point = clientPointToDocument(svg, {
                x: event.clientX,
                y: event.clientY,
              });

              if (!point) return;

              const pointerId = event.pointerId;
              const started = beginOwnedGesture(
                ownership,
                "rotate",
                pointerId,
                () =>
                  onRotateStart?.(
                    point,
                    pointerId,
                    selectionVisualBounds ?? undefined,
                  ) === true,
                cancelControllerByKind,
              );

              if (!started) return;

              event.preventDefault();

              if (
                !captureOrRollback(
                  ownership,
                  { kind: "rotate", pointerId },
                  () => svg.setPointerCapture(pointerId),
                  cancelControllerByKind,
                )
              ) {
                return;
              }

              activeRotatePointerRef.current = pointerId;
              setIsRotating(true);
            }}
            screenScale={screenScale}
          />
          <g pointerEvents="none" data-alignment-guides>
            {moveGuides.map(guide => <line key={guide.axis}
              x1={guide.axis === "x" ? guide.value : guide.from}
              y1={guide.axis === "y" ? guide.value : guide.from}
              x2={guide.axis === "x" ? guide.value : guide.to}
              y2={guide.axis === "y" ? guide.value : guide.to}
              stroke="#D946EF" strokeWidth={1} strokeDasharray="5 4" vectorEffect="non-scaling-stroke" />)}
          </g>
          <ExportMarkers zoom={viewport.zoom} />
          {marqueeBounds && (
            <rect
              data-marquee-selection
              x={marqueeBounds.x}
              y={marqueeBounds.y}
              width={marqueeBounds.width}
              height={marqueeBounds.height}
              fill="#0C9E9E"
              fillOpacity={0.08}
              stroke="#0C9E9E"
              strokeWidth={1}
              strokeDasharray="5 4"
              vectorEffect="non-scaling-stroke"
              pointerEvents="none"
            />
          )}
          {measureActive && measurePointer && (
            <g
              pointerEvents="none"
              stroke="#94A3B8"
              strokeWidth={0.8}
              strokeDasharray="4 4"
            >
              <line
                x1={measurePointer.x}
                y1={-viewport.offsetY / viewport.zoom}
                x2={measurePointer.x}
                y2={
                  ((canvasSize?.height ?? height) - viewport.offsetY) /
                  viewport.zoom
                }
                vectorEffect="non-scaling-stroke"
              />

              <line
                x1={-viewport.offsetX / viewport.zoom}
                y1={measurePointer.y}
                x2={
                  ((canvasSize?.width ?? width) - viewport.offsetX) /
                  viewport.zoom
                }
                y2={measurePointer.y}
                vectorEffect="non-scaling-stroke"
              />
            </g>
          )}

          {measureResults.map((result, index) => (
            <MeasureOverlay key={index} a={result.a} b={result.b} zoom={screenScale} unit={document.displayUnit} />
          ))}
          {measureStart && (
            <MeasureOverlay
              a={measureStart}
              b={measurePointer}
              zoom={screenScale}
              unit={document.displayUnit}
            />
          )}
          {cutting && cut && <line pointerEvents="none" x1={cut.a.x} y1={cut.a.y} x2={cut.b.x} y2={cut.b.y} stroke="#dc2626" strokeWidth={2} strokeDasharray="6 4" vectorEffect="non-scaling-stroke" />}
        </svg>
        <ExportWarning />
        {coverageItem?.type === "text" && <SketchFontCoverageNotice item={coverageItem} />}
        {arrangeMenu && arrangeItems && (
          <ActionMenu
            ariaLabel="ترتیب قرارگیری"
            items={arrangeItems}
            triggerProps={{ isOpen: true, onOpenChange: (open) => { if (!open) setArrangeMenu(null); } }}
            onAction={() => setArrangeMenu(null)}
            trigger={<MenuAnchor aria-label="ترتیب قرارگیری" excludeFromTabOrder
              className="pointer-events-none fixed h-px w-px min-w-0 p-0 opacity-0"
              style={{ left: arrangeMenu.x, top: arrangeMenu.y }} />}
          />
        )}
        {selectionVisualBounds && activeToolId === "select" && !textDraft &&
          !isMoving && !isRotating && !activeResizeHandle && (
          <div
            role="group"
            aria-label="عملیات سریع بوم"
            className="absolute inset-x-0 bottom-2 mx-auto flex w-fit max-w-full flex-wrap justify-center gap-1 rounded-lg border border-border-subtle bg-surface-default p-1 shadow-sm lg:[@media(pointer:fine)]:hidden"
          >
            {quickSelectionControls}
            {onDuplicateSelection && (
              <Button size="sm" color="ghost" variant="outlined" className="shadow-sm" onPress={() => onDuplicateSelection()}>تکثیر</Button>
            )}
            {onDeleteSelection && (
              <Button
                size="sm"
                color="error"
                variant="outlined"
                iconOnly
                icon={<IconTrashBin width={18} height={18} />}
                aria-label="حذف انتخاب"
                className="w-7 px-0"
                onPress={() => onDeleteSelection()}
              />
            )}
          </div>
        )}
        {textDraft && onTextDraftCommit && (
          <Button
            className="absolute start-2 top-2 [@media(pointer:fine)]:hidden"
            size="md"
            onPress={onTextDraftCommit}
          >
            پایان ویرایش متن
          </Button>
        )}
        {measureA && measureB && (
          <div
            className="absolute bottom-3 left-3 rounded-md border border-border-default bg-surface-default p-3 text-xs text-font-default shadow-sm"
            dir="rtl"
          >
            <div className="heading-6 mb-2">اندازه‌گیری</div>

            <div className="body-xs">
              فاصله:{" "}
              {formatMeasureLength(
                Math.hypot(measureB.x - measureA.x, measureB.y - measureA.y),
                document.displayUnit,
              )}
            </div>

            <div className="body-xs">
              اختلاف افقی:{" "}
              {formatMeasureLength(
                Math.abs(measureB.x - measureA.x),
                document.displayUnit,
              )}
            </div>

            <div className="body-xs">
              اختلاف عمودی:{" "}
              {formatMeasureLength(
                Math.abs(measureB.y - measureA.y),
                document.displayUnit,
              )}
            </div>

            <Button
              size="sm"
              variant="outlined"
              color="error"
              onPress={clearMeasure}
            >
              پاک کردن اندازه‌گیری
            </Button>
          </div>
        )}
      </div>
      <CanvasFooter
        operationStatus={operationStatus}
        zoomPercent={viewport.zoom * 100}
        onZoomChange={handleFooterZoomChange}
        onFitToPage={requestFitToPage}
      />
    </div>
  );
};

export default SketchCanvas;
