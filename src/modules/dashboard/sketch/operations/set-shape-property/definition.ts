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
  isGroupSelection,
  getGroupSelectionProperties,
} from "./groupSelectionProperties";
import { resolveSvgLocalBounds } from "@/modules/dashboard/sketch/domain/transform/svgBounds";

export type ShapeProperty = "width" | "height" | "rotation";

type EditableShape = Extract<
  SketchItem,
  { type: "rectangle" | "ellipse" | "polygon" | "star" }
>;

type Payload = {
  property: ShapeProperty;
  value: number;
  lockAspectRatio?: boolean;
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
    lockAspectRatio: data.lockAspectRatio === true,
  };
}

export function getShapeProperties(item: SketchItem) {
  if (!isEditableShape(item) && item.type !== "svg") {
    return null;
  }

  const bounds =
    item.type === "svg"
      ? resolveSvgLocalBounds(item)
      : { x: 0, y: 0, ...item.size };

  const { a, b, c, d } = item.transform;

  const scaleX = Math.hypot(a, b);
  const scaleY = Math.hypot(c, d);

  if (
    ![scaleX, scaleY, bounds.width, bounds.height].every(
      (v) => Number.isFinite(v) && v > 0,
    )
  ) {
    return null;
  }

  return {
    width: bounds.width * scaleX,
    height: bounds.height * scaleY,
    rotation: getItemEditorRotation(item),
  };
}

export const setShapePropertyOperation: OperationDefinition = {
  id: "set-shape-property",
  label: "تغییر مشخصات شکل",

  canExecute(context, payload) {
    const data = parsePayload(payload);
    if (!data) return false;
    if (isGroupSelection(context.document, context.selectedIds)) {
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
    if (isGroupSelection(context.document, context.selectedIds)) {
      return buildGroupShapePropertyChange(context, data);
    }
    const item = context.document.items.find(
      (item) => item.id === context.selectedIds[0],
    )!;
    if (item.type === "svg") {
      const properties = getShapeProperties(item);
      if (!properties) return null;

      const bounds = resolveSvgLocalBounds(item);
      const transform = item.transform;

      const localCenter = {
        x: bounds.x + bounds.width / 2,
        y: bounds.y + bounds.height / 2,
      };

      const center = transformPoint(transform, localCenter);

      if (data.property === "rotation") {
        const delta =
          ((((data.value - properties.rotation + 180) % 360) + 360) % 360) -
          180;

        if (Math.abs(delta) < 1e-10) return null;

        return {
          update: [
            {
              ...item,
              rotationDegrees: normalizeEditorAngle(data.value),
              transform: rotateTransformAroundPoint(
                transform,
                center,
                editorDeltaToSvgDelta(delta),
              ),
            },
          ],
        };
      }

      const ratio = data.value / properties[data.property];

      if (!Number.isFinite(ratio) || ratio <= 0) return null;
      if (Math.abs(ratio - 1) < 1e-10) return null;

      const next = { ...transform };

      if (data.property === "width" || data.lockAspectRatio) {
        next.a *= ratio;
        next.b *= ratio;
      }
      if (data.property === "height" || data.lockAspectRatio) {
        next.c *= ratio;
        next.d *= ratio;
      }

      next.e = center.x - next.a * localCenter.x - next.c * localCenter.y;

      next.f = center.y - next.b * localCenter.x - next.d * localCenter.y;

      return {
        update: [
          {
            ...item,
            transform: next,
          },
        ],
      };
    }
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

    const ratio = data.value / current;
    const nextSize = data.lockAspectRatio
      ? { width: item.size.width * ratio, height: item.size.height * ratio }
      : { ...item.size, [data.property]: data.value / axisScale };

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
