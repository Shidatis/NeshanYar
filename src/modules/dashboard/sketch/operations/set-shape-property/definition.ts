import type {
  SketchDocumentChange,
  SketchItem,
} from "@/modules/dashboard/sketch/domain/documents";
import { transformPoint } from "@/modules/dashboard/sketch/domain/transform/matrix";
import { rotateTransformAroundPoint } from "@/modules/dashboard/sketch/application/interactions/rotation/rotateSelectionGeomtry";
import type { OperationDefinition } from "@/modules/dashboard/sketch/registry/OperationRegistry.types";
import {
  editorDeltaToSvgDelta,
  getItemEditorRotation,
  normalizeEditorAngle,
} from "@/modules/dashboard/sketch/application/interactions/rotation/rotationAngle";
import {
  buildGroupShapePropertyChange,
  getGroupSelectionProperties,
} from "./groupSelectionProperties";

export type ShapeProperty = "width" | "height" | "rotation";

type EditableShape = Extract<
  SketchItem,
  { type: "rectangle" | "ellipse" | "polygon" | "star" }
>;

type Payload = {
  property: ShapeProperty;
  value: number;
};

function isEditableShape(item: SketchItem): item is EditableShape {
  return (
    item.type === "rectangle" ||
    item.type === "ellipse" ||
    item.type === "polygon" ||
    item.type === "star"
  );
}

function parsePayload(value: unknown): Payload | null {
  if (!value || typeof value !== "object") return null;

  const data = value as Partial<Payload>;

  if (
    data.property !== "width" &&
    data.property !== "height" &&
    data.property !== "rotation"
  ) {
    return null;
  }

  if (typeof data.value !== "number" || !Number.isFinite(data.value)) {
    return null;
  }

  if (data.property !== "rotation" && data.value <= 0) {
    return null;
  }

  return {
    property: data.property,
    value: data.value,
  };
}

export function getShapeProperties(item: SketchItem) {
  if (!isEditableShape(item)) return null;

  const { a, b, c, d } = item.transform;
  const scaleX = Math.hypot(a, b);
  const scaleY = Math.hypot(c, d);

  if (![scaleX, scaleY].every(Number.isFinite) || scaleX <= 0 || scaleY <= 0) {
    return null;
  }

  return {
    width: item.size.width * scaleX,
    height: item.size.height * scaleY,
    rotation: getItemEditorRotation(item),
  };
}

export const setShapePropertyOperation: OperationDefinition = {
  id: "set-shape-property",
  label: "تغییر مشخصات شکل",

  canExecute(context, payload) {
    const data = parsePayload(payload);
    if (!data) return false;
    if (context.selectedIds.length > 1) {
      return (
        getGroupSelectionProperties(context.document, context.selectedIds) !==
        null
      );
    }
    if (context.selectedIds.length !== 1) return false;

    const item = context.document.items.find(
      (item) => item.id === context.selectedIds[0],
    );

    return !!item && item.visible && getShapeProperties(item) !== null;
  },

  buildChange(context, payload): SketchDocumentChange | null {
    if (!this.canExecute(context, payload)) return null;

    const data = parsePayload(payload)!;
    if (context.selectedIds.length > 1) {
      return buildGroupShapePropertyChange(context, data);
    }
    const item = context.document.items.find(
      (item) => item.id === context.selectedIds[0],
    )!;

    if (!isEditableShape(item)) return null;

    const properties = getShapeProperties(item)!;
    const transform = item.transform;

    // Keep the actual geometric center fixed.
    const center = transformPoint(transform, {
      x: item.size.width / 2,
      y: item.size.height / 2,
    });

    if (data.property === "rotation") {
      const delta =
        ((((data.value - properties.rotation + 540) % 360) + 360) % 360) - 180;

      if (Math.abs(delta) < 1e-10) return null;

      return {
        update: [
          {
            ...item,
            rotationDegrees: normalizeEditorAngle(properties.rotation + delta),
            transform: rotateTransformAroundPoint(
              transform,
              center,
              editorDeltaToSvgDelta(delta),
            ),
          },
        ],
      };
    }

    const current = properties[data.property];

    if (Math.abs(current - data.value) < 1e-9) {
      return null;
    }

    const axisScale =
      data.property === "width"
        ? Math.hypot(transform.a, transform.b)
        : Math.hypot(transform.c, transform.d);

    const nextSize = {
      ...item.size,
      [data.property]: data.value / axisScale,
    };

    const nextTransform = {
      ...transform,
      e:
        center.x -
        (transform.a * nextSize.width) / 2 -
        (transform.c * nextSize.height) / 2,
      f:
        center.y -
        (transform.b * nextSize.width) / 2 -
        (transform.d * nextSize.height) / 2,
    };

    return {
      update: [
        {
          ...item,
          rotationDegrees: properties.rotation,
          size: nextSize,
          transform: nextTransform,
        },
      ],
    };
  },
};
