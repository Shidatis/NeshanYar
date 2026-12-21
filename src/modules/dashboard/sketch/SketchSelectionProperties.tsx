"use client";

import {
  memo,
  useCallback,
  useContext,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import type { SketchSession } from "./application/editor/SketchSession";
import { TransformPreviewContext } from "./workspace/transformPreview";
import { createSelectionPropertiesReader } from "./workspace/selectionPropertiesSnapshot";
import { createSketchOperationRegistry } from "./operations/createSketchOperationRegistry";
import type { ShapeProperty } from "./operations/set-shape-property/definition";
import { commitNumericRotation } from "./application/interactions/rotation/commitNumericRotation";
import { resizeTextItemByProperty } from "./application/interactions/text/resizeTextItem";
import { toDocumentUnit } from "./domain/documents";
import TextInput from "st/components/Form/TextInput";
import Button from "st/components/Button";
import { IconLock, IconUnlocked } from "icons";

type PropertyInputProps = {
  stacked?: boolean;
  property: ShapeProperty;
  value?: number;
  unit: string;
  disabled: boolean;
  readOnly?: boolean;
  onCommit: (value: number) => void;
};

const PropertyInput = memo(function PropertyInput({
  property,
  stacked,
  value,
  unit,
  disabled,
  readOnly = false,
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
  const className = stacked
    ? "w-full min-w-0"
    : "w-fit max-w-30 lg:w-30 xl:w-22 2xl:w-26";

  return (
    <div
      className={
        stacked
          ? property === "rotation"
            ? "col-start-2 row-span-2 row-start-1 min-w-0"
            : "col-start-3 min-w-0"
          : undefined
      }
      onFocusCapture={() => {
        cancelRef.current = false;
        setDraft(displayedNumber);
        setEditing(true);
      }}
      onBlurCapture={() => {
        if (!cancelRef.current && !readOnly) {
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
      {stacked && property !== "rotation" && (
        <span className="sr-only">{labels[property]}</span>
      )}
      <TextInput
        name={property}
        size={stacked ? "sm" : undefined}
        value={editing && !readOnly ? draft : displayedNumber}
        onChange={(next) => setDraft(String(next ?? ""))}
        placeholder={labels[property]}
        isDisabled={disabled}
        isReadOnly={readOnly}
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
  stacked = false,
}: {
  session: SketchSession;
  stacked?: boolean;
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

  const aspectRatioLocked = useSyncExternalStore(
    session.editorStore.subscribe,
    () => session.editorStore.getState().aspectRatioLocked,
    () => false,
  );
  const canRotate = propertyValues?.rotation !== undefined;
  const canResize =
    !propertyValues?.dimensionsReadOnly &&
    propertyValues?.width !== undefined &&
    propertyValues.height !== undefined;
  const handlePropertyCommit = useCallback(
    (property: ShapeProperty, value: number) => {
      if (!Number.isFinite(value)) return;
      if (property === "rotation") {
        if (canRotate) commitNumericRotation(session, value);
        return;
      }
      if (!canResize) return;
      const documentValue = toDocumentUnit(value, document.displayUnit);
      const lockAspectRatio = session.editorStore.getState().aspectRatioLocked;

      if (property === "width" || property === "height") {
        // Text-in-progress: resize the draft only (committed on end edit).
        const textEdit = session.textEdit.getSnapshot();
        if (textEdit) {
          const next = resizeTextItemByProperty(
            textEdit.draft,
            property,
            documentValue,
            lockAspectRatio,
          );
          if (next) session.textEdit.update(next);
          return;
        }

        // Committed selected text: same resize rules, one History entry.
        if (selectedIds.length === 1) {
          const item = document.items.find(
            (candidate) => candidate.id === selectedIds[0],
          );
          if (item?.type === "text" && item.visible) {
            const next = resizeTextItemByProperty(
              item,
              property,
              documentValue,
              lockAspectRatio,
            );
            if (next) {
              session.documentStore.getState().applyChange({ update: [next] });
            }
            return;
          }
        }
      }

      const change = operationRegistry.buildChange(
        "set-shape-property",
        { document, selectedIds },
        {
          property,
          value: documentValue,
          lockAspectRatio,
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
    <div className={stacked ? "w-full min-w-0" : "flex shrink-0 items-center"}>
      <div
        className={
          stacked
            ? "grid grid-cols-[auto_minmax(5rem,2fr)_minmax(6rem,3fr)] grid-rows-2 items-center gap-1 [&>*:first-child]:row-span-2"
            : "gap-8x flex flex-row items-center"
        }
      >
        <Button
          color="ghost"
          variant="outlined"
          className="shadow-sm"
          // size="lg"
          aria-label="قفل نسبت ابعاد"
          aria-pressed={aspectRatioLocked}
          onPress={() =>
            session.editorStore
              .getState()
              .setAspectRatioLocked(!aspectRatioLocked)
          }
          icon={
            aspectRatioLocked ? (
              <IconLock width={24} height={24} />
            ) : (
              <IconUnlocked
                width={24}
                height={24}
                // color= ""
              />
            )
          }
          iconOnly
        />
        <PropertyInput
          stacked={stacked}
          key={`${propertyValues?.id ?? "none"}-rotation`}
          property="rotation"
          value={propertyValues?.rotation}
          unit="°"
          disabled={!canRotate}
          onCommit={commitRotation}
        />
        <PropertyInput
          stacked={stacked}
          key={`${propertyValues?.id ?? "none"}-height`}
          property="height"
          value={propertyValues?.height}
          unit={document.displayUnit}
          disabled={
            propertyValues?.width === undefined ||
            propertyValues.height === undefined
          }
          readOnly={propertyValues?.dimensionsReadOnly}
          onCommit={commitHeight}
        />
        {!stacked && <span className="text-font-neutral">x</span>}
        <PropertyInput
          stacked={stacked}
          key={`${propertyValues?.id ?? "none"}-width`}
          property="width"
          value={propertyValues?.width}
          unit={document.displayUnit}
          disabled={
            propertyValues?.width === undefined ||
            propertyValues.height === undefined
          }
          readOnly={propertyValues?.dimensionsReadOnly}
          onCommit={commitWidth}
        />
      </div>
    </div>
  );
});

export default SelectionProperties;
