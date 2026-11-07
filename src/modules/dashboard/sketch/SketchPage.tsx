"use client";

import { useEffect } from "react";
import SketchToolbar from "@/modules/dashboard/sketch/SketchToolbar";
import SketchWorkspace, {
  type SketchTransformPreview,
} from "@/modules/dashboard/sketch/workspace/SketchWorkspace";
import { useState } from "react";
import { createSketchSession } from "@/modules/dashboard/sketch/application/editor/SketchSession";
import {
  SKETCH_SCHEMA_VERSION,
  type SketchDocument,
  fromDocumentUnit,
  toDocumentUnit,
} from "@/modules/dashboard/sketch/domain/documents";
import { rectangleDefinition } from "@/modules/dashboard/sketch/items/rectangle/definition";
import { useSyncExternalStore } from "react";
import { createSketchOperationRegistry } from "@/modules/dashboard/sketch/operations/createSketchOperationRegistry";
import {
  getShapeProperties,
  type ShapeProperty,
} from "@/modules/dashboard/sketch/operations/set-shape-property/definition";
import { getGroupSelectionProperties } from "@/modules/dashboard/sketch/operations/set-shape-property/groupSelectionProperties";
import { getSelectionGeometryBounds } from "@/modules/dashboard/sketch/domain/transform/bounds";
import { resolveSketchGeometryBounds } from "@/modules/dashboard/sketch/domain/transform/sketchBoundsResolver";
import {
  editorDeltaToSvgDelta,
  normalizeEditorAngle,
} from "@/modules/dashboard/sketch/application/interactions/rotation/rotationAngle";

const initialDocument: SketchDocument = {
  id: "sketch-document-1",
  schemaVersion: SKETCH_SCHEMA_VERSION,
  name: "سند جدید",
  page: {
    width: 800,
    height: 600,
  },
  displayUnit: "mm",
  items: [
    rectangleDefinition.create({
      id: "rectangle-A",
      center: { x: 250, y: 300 },
    }),
    rectangleDefinition.create({
      id: "rectangle-B",
      center: { x: 550, y: 300 },
    }),
  ],
  customFonts: [],
};

const SketchPage = () => {
  const [session] = useState(() => createSketchSession(initialDocument));
  const [transformPreview, setTransformPreview] =
    useState<SketchTransformPreview | null>(null);
  const [operationRegistry] = useState(createSketchOperationRegistry);

  const document = useSyncExternalStore(
    session.documentStore.subscribe,
    () => session.documentStore.getState().getDocument(),
    () => session.documentStore.getState().getDocument(),
  );

  const selectedIds = useSyncExternalStore(
    session.editorStore.subscribe,
    () => session.editorStore.getState().selectedIds,
    () => session.editorStore.getState().selectedIds,
  );

  const propertyDocument = transformPreview?.document ?? document;

  const selectedItem =
    selectedIds.length === 1
      ? propertyDocument.items.find((item) => item.id === selectedIds[0])
      : undefined;

  const properties =
    selectedIds.length > 1
      ? (() => {
          const group = getGroupSelectionProperties(
            propertyDocument,
            selectedIds,
          );

          if (!group) return null;

          const committedAngle = session.rotationState.getAngle(
            document,
            selectedIds,
          );

          if (committedAngle === null) return null;

          return {
            ...group,
            rotation: normalizeEditorAngle(
              committedAngle + (transformPreview?.rotationDeltaDegrees ?? 0),
            ),
          };
        })()
      : selectedItem
        ? getShapeProperties(selectedItem)
        : null;

  const propertyValues = properties
    ? {
        id: selectedIds.join("|"),
        width: fromDocumentUnit(properties.width, document.displayUnit),
        height: fromDocumentUnit(properties.height, document.displayUnit),
        rotation: properties.rotation,
      }
    : null;

  const handlePropertyCommit = (property: ShapeProperty, value: number) => {
    if (!properties || !Number.isFinite(value)) return;

    if (property === "rotation" && selectedIds.length > 1) {
      const currentAngle = session.rotationState.getAngle(
        document,
        selectedIds,
      );

      if (currentAngle === null) return;

      // Shortest relative rotation.
      const delta = ((((value - currentAngle + 180) % 360) + 360) % 360) - 180;

      if (Math.abs(delta) < 1e-10) return;

      const bounds = getSelectionGeometryBounds(
        document,
        selectedIds,
        resolveSketchGeometryBounds,
      );

      if (!bounds) return;

      const center = {
        x: bounds.x + bounds.width / 2,
        y: bounds.y + bounds.height / 2,
      };

      const change = operationRegistry.buildChange(
        "rotate-selection",
        { document, selectedIds },
        {
          center,
          angleDegrees: editorDeltaToSvgDelta(delta),
        },
      );

      if (!change) return;

      const documentStore = session.documentStore.getState();

      documentStore.applyChange(change);

      const nextDocument = session.documentStore.getState().getDocument();

      session.rotationState.recordRotation(
        document,
        nextDocument,
        selectedIds,
        delta,
      );

      return;
    }

    const documentValue =
      property === "rotation"
        ? value
        : toDocumentUnit(value, document.displayUnit);

    const change = operationRegistry.buildChange(
      "set-shape-property",
      { document, selectedIds },
      {
        property,
        value: documentValue,
      },
    );

    if (change) {
      session.documentStore.getState().applyChange(change);
    }
  };

  const canUndo = useSyncExternalStore(
    session.documentStore.subscribe,
    () => session.documentStore.getState().history.past.length > 0,
    () => false,
  );

  const canRedo = useSyncExternalStore(
    session.documentStore.subscribe,
    () => session.documentStore.getState().history.future.length > 0,
    () => false,
  );

  const handleUndo = () => {
    if (!canUndo) return;

    session.documentStore.getState().undo();
  };

  const handleRedo = () => {
    if (!canRedo) return;

    session.documentStore.getState().redo();
  };

  useEffect(() => {
    return () => session.dispose();
  }, [session]);

  const activeToolId = useSyncExternalStore(
    session.editorStore.subscribe,
    () => session.editorStore.getState().activeToolId,
    () => "select",
  );
  return (
    <div className="flex h-full min-h-0 w-full flex-col overflow-hidden">
      {/* نوار ابزار اصلی */}
      <div className="min-w-0 shrink-0 overflow-x-auto">
        <SketchToolbar
          canUndo={canUndo}
          canRedo={canRedo}
          handleUndo={handleUndo}
          handleRedo={handleRedo}
          onToolChange={(toolId) => {
            session.editorStore.getState().setActiveTool(toolId);
          }}
          propertyValues={propertyValues}
          displayUnit={document.displayUnit}
          onPropertyCommit={handlePropertyCommit}
        />
      </div>
      <p className="bg-surface-subtle border-border-default text-font-default py-8x px-16x caption-md border">
        مقادیر نسبت به مرکز صفحه محاسبه می‌شوند. برای اندازه‌گیری تولیدی، ابعاد
        نهایی را در خروجی بررسی کنید.
      </p>
      {/* محیط اصلی طراحی */}
      <div className="flex min-h-0 min-w-0 flex-1 overflow-hidden">
        <SketchWorkspace
          session={session}
          onPreviewChange={setTransformPreview}
        />
      </div>
    </div>
  );
};

export default SketchPage;
