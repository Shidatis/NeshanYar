"use client";

import { useEffect, useRef, useContext, useCallback, memo } from "react";
import SketchToolbar from "@/modules/dashboard/sketch/SketchToolbar";
import SketchWorkspace, {
  type SketchWorkspaceHandle,
} from "@/modules/dashboard/sketch/workspace/SketchWorkspace";
import {
  createTransformPreviewStore,
  TransformPreviewContext,
} from "./workspace/transformPreview";
import { createSelectionPropertiesReader } from "./workspace/selectionPropertiesSnapshot";
import type { SketchSession } from "./application/editor/SketchSession";
import { useState } from "react";
import { createSketchSession } from "@/modules/dashboard/sketch/application/editor/SketchSession";
import {
  SKETCH_SCHEMA_VERSION,
  type SketchDocument,
  toDocumentUnit,
} from "@/modules/dashboard/sketch/domain/documents";
import { useSyncExternalStore } from "react";
import { createSketchOperationRegistry } from "@/modules/dashboard/sketch/operations/createSketchOperationRegistry";
import { type ShapeProperty } from "@/modules/dashboard/sketch/operations/set-shape-property/definition";
import { commitNumericRotation } from "./application/interactions/rotation/commitNumericRotation";
import Button from "st/components/Button";
import Modal from "st/components/Modal/Modal";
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

const PropertyInput = memo(function PropertyInput({
  property,
  value,
  unit,
  disabled,
  onCommit,
}: PropertyInputProps) {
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
});

const SelectionProperties = memo(function SelectionProperties({
  session,
}: {
  session: SketchSession;
}) {
  const previewStore = useContext(TransformPreviewContext);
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

  // T-150: W / H / Rotation stay live during a gesture preview, but from a
  // value-stable snapshot: a preview that leaves them unchanged (Move) does
  // not re-render this bar.
  const [propertiesReader] = useState(() =>
    createSelectionPropertiesReader(session, previewStore),
  );
  const propertyValues = useSyncExternalStore(
    propertiesReader.subscribe,
    propertiesReader.getSnapshot,
    propertiesReader.getSnapshot,
  );

  const canRotate = propertyValues?.rotation !== undefined;
  const canResize =
    propertyValues?.width !== undefined && propertyValues.height !== undefined;
  const handlePropertyCommit = useCallback(
    (property: ShapeProperty, value: number) => {
      if (!Number.isFinite(value)) return;
      if (property === "rotation") {
        if (canRotate) commitNumericRotation(session, value);
        return;
      }
      if (!canResize) return;
      const documentValue = toDocumentUnit(value, document.displayUnit);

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
    },
    [canRotate, canResize, document, selectedIds, operationRegistry, session],
  );
  const commitWidth = useCallback(
    (value: number) => handlePropertyCommit("width", value),
    [handlePropertyCommit],
  );
  const commitHeight = useCallback(
    (value: number) => handlePropertyCommit("height", value),
    [handlePropertyCommit],
  );
  const commitRotation = useCallback(
    (value: number) => handlePropertyCommit("rotation", value),
    [handlePropertyCommit],
  );

  return (
    <div className="px-16x py-8x border-border-subtle bg-surface-subtle flex flex-row items-center justify-between  border">
      <div className="gap-8x flex flex-row items-center">
        <PropertyInput
          key={`${propertyValues?.id ?? "none"}-rotation`}
          property="rotation"
          value={propertyValues?.rotation}
          unit="°"
          disabled={!canRotate}
          onCommit={commitRotation}
        />
        <PropertyInput
          key={`${propertyValues?.id ?? "none"}-height`}
          property="height"
          value={propertyValues?.height}
          unit={document.displayUnit}
          disabled={!canResize}
          onCommit={commitHeight}
        />
        <span className="text-font-neutral">x</span>
        <PropertyInput
          key={`${propertyValues?.id ?? "none"}-width`}
          property="width"
          value={propertyValues?.width}
          unit={document.displayUnit}
          disabled={!canResize}
          onCommit={commitWidth}
        />
      </div>
      <p className=" text-font-default caption-md ">
        مقادیر نسبت به مرکز صفحه محاسبه می‌شوند. برای اندازه‌گیری تولیدی، ابعاد
        نهایی را در خروجی بررسی کنید.
      </p>
    </div>
  );
});

const SketchPage = () => {
  const [session] = useState(() => createSketchSession(initialDocument));
  const [previewStore] = useState(createTransformPreviewStore);
  const workspaceRef = useRef<SketchWorkspaceHandle>(null);
  const [clearOpen, setClearOpen] = useState(false);
  const canClearPage = useSyncExternalStore(
    session.documentStore.subscribe,
    () => session.documentStore.getState().getDocument().items.length > 0,
    () => false,
  );
  const openClearDialog = useCallback(() => setClearOpen(true), []);
  const confirmClearPage = () => {
    workspaceRef.current?.clearPage();
    setClearOpen(false);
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

  const handleUndo = useCallback(() => {
    session.documentStore.getState().undo();
  }, [session]);

  const handleRedo = useCallback(() => {
    session.documentStore.getState().redo();
  }, [session]);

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

  const handleToolChange = useCallback(
    (toolId: string) => session.editorStore.getState().setActiveTool(toolId),
    [session],
  );
  const activeToolId = useSyncExternalStore(
    session.editorStore.subscribe,
    () => session.editorStore.getState().activeToolId,
    () => "select",
  );
  return (
    <TransformPreviewContext.Provider value={previewStore}>
      <div
        data-sketch-root=""
        className="flex h-full min-h-0 w-full flex-col overflow-hidden"
      >
        {/* نوار ابزار اصلی */}
        <div className="min-w-0 shrink-0 overflow-x-auto">
          <SketchToolbar
            canUndo={canUndo}
            canRedo={canRedo}
            canClearPage={canClearPage}
            onClearPage={openClearDialog}
            handleUndo={handleUndo}
            handleRedo={handleRedo}
            activeToolId={activeToolId}
            onToolChange={handleToolChange}
          />
        </div>
        <SelectionProperties session={session} />
        {/* محیط اصلی طراحی */}
        <div className="flex min-h-0 min-w-0 flex-1 overflow-hidden">
          <SketchWorkspace ref={workspaceRef} session={session} />
        </div>
      </div>
      <Modal
        isOpen={clearOpen}
        onOpenChange={setClearOpen}
        modalName="تمام اشیای صفحه حذف شوند؟"
        modalClassName="max-w-sm"
        isDismissable
      >
        <p className="heading-4 text-font-error">تمام اشیای صفحه حذف شوند؟</p>
        <div className="flex justify-end gap-2">
          <Button
            autoFocus
            variant="outlined"
            onPress={() => setClearOpen(false)}
          >
            انصراف
          </Button>
          <Button color="error" onPress={confirmClearPage}>
            حذف همه
          </Button>
        </div>
      </Modal>
    </TransformPreviewContext.Provider>
  );
};

export default SketchPage;
