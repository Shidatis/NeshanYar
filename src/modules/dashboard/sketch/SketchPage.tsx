"use client";

import { useEffect, useRef } from "react";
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
import TextInput from "st/components/Form/TextInput";

const initialDocument: SketchDocument = {
  id: "sketch-document-1",
  schemaVersion: SKETCH_SCHEMA_VERSION,
  name: "سند جدید",
  page: {
    width: toDocumentUnit(210, "mm"),
    height: toDocumentUnit(297, "mm"),
  },
  displayUnit: "mm",
  items: [],
  customFonts: [],
};

type PropertyInputProps = {
  property: ShapeProperty;
  value?: number;
  unit: string;
  disabled: boolean;
  onCommit: (value: number) => void;
};

const PropertyInput = ({
  property,
  value,
  unit,
  disabled,
  onCommit,
}: PropertyInputProps) => {
  const [draft, setDraft] = useState("");
  const [editing, setEditing] = useState(false);
  const cancelRef = useRef(false);

  const displayedNumber =
    value === undefined ? "" : String(Number(value.toFixed(3)));

  const labels = {
    width: "عرض",
    height: "ارتفاع",
    rotation: "زاویه چرخش",
  };
  const className = "w-fit max-w-[120px]";

  return (
    <div
      onFocusCapture={() => {
        cancelRef.current = false;
        setDraft(displayedNumber);
        setEditing(true);
      }}
      onBlurCapture={() => {
        if (!cancelRef.current) {
          const normalized = draft.trim().replace(",", ".");
          const parsed = Number(normalized);

          if (
            normalized !== "" &&
            Number.isFinite(parsed) &&
            (property === "rotation" || parsed > 0) &&
            parsed !== Number(displayedNumber)
          ) {
            onCommit(parsed);
          }
        }

        cancelRef.current = false;
        setEditing(false);
      }}
      onKeyDownCapture={(event) => {
        if (event.key === "Escape") {
          cancelRef.current = true;
          (event.target as HTMLElement).blur();
        }

        if (event.key === "Enter") {
          (event.target as HTMLElement).blur();
        }
      }}
    >
      <TextInput
        name={property}
        size="sm"
        value={editing ? draft : displayedNumber}
        onChange={(next) => setDraft(String(next ?? ""))}
        placeholder={labels[property]}
        isDisabled={disabled}
        Left={<span className="text-font-neutral">{unit}</span>}
        // Right={
        //   <span className="text-font-neutral pl!">{labels[property]}</span>
        // }
        className={className}
        hasDecimal
      />
    </div>
  );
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

  const sessionDisposeTimer = useRef<ReturnType<typeof setTimeout> | null>(
    null,
  );
  useEffect(() => {
    // StrictMode replays setup after cleanup with the same session.
    // Keep disposal deferred until the session really leaves the page.
    if (sessionDisposeTimer.current !== null) {
      clearTimeout(sessionDisposeTimer.current);
      sessionDisposeTimer.current = null;
    }
    return () => {
      sessionDisposeTimer.current = setTimeout(() => session.dispose(), 0);
    };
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
          activeToolId={activeToolId}
          onToolChange={(toolId) => {
            session.editorStore.getState().setActiveTool(toolId);
          }}
        />
      </div>
      <div className="px-16x py-8x border-border-subtle bg-surface-subtle flex flex-row items-center justify-between  border">
        <div className="gap-8x flex flex-row items-center">
          <PropertyInput
            key={`${propertyValues?.id ?? "none"}-rotation`}
            property="rotation"
            value={propertyValues?.rotation}
            unit="°"
            disabled={!propertyValues}
            onCommit={(value) => handlePropertyCommit("rotation", value)}
          />
          <PropertyInput
            key={`${propertyValues?.id ?? "none"}-height`}
            property="height"
            value={propertyValues?.height}
            unit={document.displayUnit}
            disabled={!propertyValues}
            onCommit={(value) => handlePropertyCommit("height", value)}
          />
          <span className="text-font-neutral">x</span>
          <PropertyInput
            key={`${propertyValues?.id ?? "none"}-width`}
            property="width"
            value={propertyValues?.width}
            unit={document.displayUnit}
            disabled={!propertyValues}
            onCommit={(value) => handlePropertyCommit("width", value)}
          />
        </div>
        <p className=" text-font-default caption-md ">
          مقادیر نسبت به مرکز صفحه محاسبه می‌شوند. برای اندازه‌گیری تولیدی،
          ابعاد نهایی را در خروجی بررسی کنید.
        </p>
      </div>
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
