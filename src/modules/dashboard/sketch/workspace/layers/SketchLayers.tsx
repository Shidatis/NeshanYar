"use client";
import { memo } from "react";
import { getLayerTree } from "./layerTree";
import Button from "st/components/Button";
import SketchCollapsiblePanel from "@/modules/dashboard/sketch/workspace/SketchCollapsiblePanel";

import {
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type PointerEvent,
} from "react";

import { GridList, useDragAndDrop } from "react-aria-components";

import type { SketchSession } from "@/modules/dashboard/sketch/application/editor/SketchSession";

import SketchLayerItem from "@/modules/dashboard/sketch/workspace/layers/SketchLayerItem";
import { SearchBar } from "st/components/Table";
import {
  applyLayerSelectionChange,
  getLayerName,
  isBlankListPointer,
  isReorderEnabled,
  reorderLayers,
  setLayerVisibility,
} from "@/modules/dashboard/sketch/workspace/layers/layersModel";
import SketchLayerQuickActions from "./SketchLayerQuickActions";
import { shouldDeleteCanvasSelection } from "../canvas/controllers/deleteShortcut";

type Props = {
  session: SketchSession;
  onDuplicate?: () => void;
  onUngroup?: (id: string) => void;
  onDelete?: () => void;
  onClear?: () => void;
};

function SketchLayers({ session, onDuplicate, onDelete, onClear, onUngroup }: Props) {
  // Same subscription pattern as SketchWorkspace.
  // Snapshots are stable references owned by the stores.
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

  const items = document.items;

  const [search, setSearch] = useState<string>("");
  const [expanded, setExpanded] = useState<Set<string>>(() => new Set());
  const [prevSelectedIds, setPrevSelectedIds] = useState(selectedIds);

  // Expand ancestors when selection changes (adjust state during render).
  if (selectedIds !== prevSelectedIds) {
    setPrevSelectedIds(selectedIds);
    const byId = new Map(items.map((item) => [item.id, item]));
    const next = new Set(expanded);
    let changed = false;
    for (const id of selectedIds) {
      let parent = byId.get(id)?.parentId;
      const seen = new Set<string>();
      while (parent && !seen.has(parent)) {
        seen.add(parent);
        if (!next.has(parent)) {
          next.add(parent);
          changed = true;
        }
        parent = byId.get(parent)?.parentId;
      }
    }
    if (changed) setExpanded(next);
  }

  // Canvas: bottom -> top
  // Layers: top -> bottom
  const rows = useMemo(
    () => getLayerTree(items, expanded, search),
    [items, expanded, search],
  );
  const filteredItems = useMemo(() => rows.map((row) => row.item), [rows]);
  const rowById = useMemo(
    () => new Map(rows.map((row) => [row.item.id, row])),
    [rows],
  );

  // Order always comes from the Document store; React Aria only
  // reports the drop. Disabled while a search filter is active.
  const { dragAndDropHooks } = useDragAndDrop({
    isDisabled: !isReorderEnabled(search),
    getItems: (keys) => {
      const byId = new Map(items.map((item) => [item.id, item] as const));

      return [...keys].map((key) => {
        const item = byId.get(String(key));
        return { "text/plain": item ? getLayerName(item) : String(key) };
      });
    },
    onReorder(event) {
      if (event.target.dropPosition === "on") return;

      reorderLayers(
        session,
        [...event.keys].map(String),
        String(event.target.key),
        event.target.dropPosition,
      );
    },
  });

  const touchDrag = useRef<{
    id: number;
    layerId: string;
    startY: number;
  } | null>(null);
  const [touchDrop, setTouchDrop] = useState<{
    layerId: string;
    position: "before" | "after";
  } | null>(null);

  const handleTouchDragStart = (
    event: PointerEvent<HTMLSpanElement>,
    layerId: string,
  ) => {
    if (
      event.pointerType !== "touch" ||
      !event.isPrimary ||
      !isReorderEnabled(search)
    )
      return;
    event.preventDefault();
    event.stopPropagation();
    event.currentTarget.setPointerCapture(event.pointerId);
    touchDrag.current = { id: event.pointerId, layerId, startY: event.clientY };
  };

  const getTouchDrop = (event: PointerEvent<HTMLElement>) => {
    const drag = touchDrag.current;
    if (
      !drag ||
      drag.id !== event.pointerId ||
      Math.abs(event.clientY - drag.startY) < 3
    )
      return null;
    const row = event.currentTarget.ownerDocument
      .elementFromPoint(event.clientX, event.clientY)
      ?.closest<HTMLElement>("[data-sketch-layer-id]");
    const layerId = row?.dataset.sketchLayerId;
    if (
      !row ||
      !layerId ||
      layerId === drag.layerId ||
      !event.currentTarget.contains(row)
    )
      return null;
    const bounds = row.getBoundingClientRect();
    const position =
      event.clientY < bounds.top + bounds.height / 2 ? "before" : "after";
    return { layerId, position } as const;
  };

  const clearTouchDrag = (pointerId: number) => {
    if (touchDrag.current?.id !== pointerId) return;
    touchDrag.current = null;
    setTouchDrop(null);
  };

  const selectedLayer =
    selectedIds.length === 1
      ? items.find((item) => item.id === selectedIds[0])
      : undefined;
  const movingIds = selectedLayer && isReorderEnabled(search) ? [selectedLayer.id] : [];
  const siblings = selectedLayer && movingIds.length
    ? items.filter(item => (item.parentId ?? null) === (selectedLayer.parentId ?? null))
    : [];
  const index = siblings.findIndex(item => item.id === selectedLayer?.id);
  const above = siblings[index + 1];
  const below = siblings[index - 1];

  return (
    <SketchCollapsiblePanel
      title="لایه‌ها"
      width={300}
      headerExtra={
        <span className="body-base text-inherit">{items.length} لایه</span>
      }
    >
      <div className="gap-16x flex shrink-0 flex-col pt-4">
        <div className="px-16x gap-8x flex flex-col">
          <SearchBar
            placeholder="جستجو بین لایه‌ها"
            onSearchChange={(value) => {
              setSearch(value || "");
            }}
            clear
          />
          <h6 className="heading-6 text-font-default">ساختار طرح</h6>
        </div>
      </div>

      <div
        className="contents"
        onPointerMove={(event) => {
          if (touchDrag.current?.id !== event.pointerId) return;
          const next = getTouchDrop(event);
          setTouchDrop((previous) =>
            previous?.layerId === next?.layerId &&
            previous?.position === next?.position
              ? previous
              : next,
          );
        }}
        onPointerUp={(event) => {
          const drag = touchDrag.current;
          if (!drag || drag.id !== event.pointerId) return;
          const target = getTouchDrop(event);
          clearTouchDrag(event.pointerId);
          if (!target || !isReorderEnabled(search)) return;
          reorderLayers(session, [drag.layerId], target.layerId, target.position);
        }}
        onPointerCancel={(event) => clearTouchDrag(event.pointerId)}
        onLostPointerCapture={(event) => clearTouchDrag(event.pointerId)}
        onKeyDownCapture={(event) => {
          const list = event.currentTarget;
          const active = list.ownerDocument.activeElement;
          if (!onDelete || !selectedIds.length || !shouldDeleteCanvasSelection(
            event.nativeEvent, active, list.contains(active), !!touchDrag.current, list,
          )) return;
          event.preventDefault();
          event.stopPropagation();
          onDelete();
        }}
      >
      <GridList
        aria-label="لایه‌های طراحی"
        items={filteredItems}
        dependencies={[rows, touchDrop, search]}
        selectionMode="multiple"
        selectionBehavior="replace"
        selectedKeys={selectedIds}
        onSelectionChange={(keys) => {
          applyLayerSelectionChange(
            session,
            keys,
            filteredItems.map((item) => item.id),
          );
        }}
        onPointerDown={(e) => {
          const element = e.currentTarget;

          if (
            isBlankListPointer({
              isListElement: e.target === element,
              clientX: e.clientX,
              clientY: e.clientY,
              rect: element.getBoundingClientRect(),
              clientLeft: element.clientLeft,
              clientTop: element.clientTop,
              clientWidth: element.clientWidth,
              clientHeight: element.clientHeight,
            })
          ) {
            session.editorStore.getState().clearSelection();
          }
        }}
        dragAndDropHooks={dragAndDropHooks}
        className="gap-8x py-8x px-16x flex min-h-0 flex-1 flex-col overflow-y-auto outline-none"
        renderEmptyState={() => (
          <p className="body-base p-16x text-font-error text-center">
            {items.length === 0
              ? "هنوز لایه‌ای ایجاد نشده است."
              : "لایه‌ای با این مشخصات یافت نشد."}
          </p>
        )}
      >
        {(item) => (
          <SketchLayerItem
            item={item}
            onUngroup={onUngroup}
            displayName={rowById.get(item.id)?.name}
            depth={rowById.get(item.id)?.depth}
            memberCount={rowById.get(item.id)?.count}
            expanded={rowById.get(item.id)?.expanded}
            onToggleExpanded={() =>
              setExpanded((previous) => {
                const next = new Set(previous);
                if (next.has(item.id)) next.delete(item.id);
                else next.add(item.id);
                return next;
              })
            }
            onTouchDragStart={handleTouchDragStart}
            dropPosition={
              touchDrop?.layerId === item.id ? touchDrop.position : undefined
            }
            onToggleVisibility={(id, visible) => {
              setLayerVisibility(session, id, visible);
            }}
          />
        )}
      </GridList>
      </div>
      <div className="flex flex-wrap gap-2 px-4 py-2 lg:[@media(pointer:fine)]:hidden">
        <Button
          color="ghost"
          variant="outlined"
          className="shadow-sm"
          size="sm"
          isDisabled={!above}
          onPress={() => {
            if (above) reorderLayers(session, movingIds, above.id, "before");
          }}
        >
          یک لایه بالاتر
        </Button>
        <Button
          color="ghost"
          variant="outlined"
          className="shadow-sm"
          size="sm"
          isDisabled={!below}
          onPress={() => {
            if (below) reorderLayers(session, movingIds, below.id, "after");
          }}
        >
          یک لایه پایین‌تر
        </Button>
      </div>
      <SketchLayerQuickActions
        hasSelection={selectedIds.length > 0}
        hasItems={items.length > 0}
        onDuplicate={() => onDuplicate?.()}
        onDelete={() => onDelete?.()}
        onClear={() => onClear?.()}
      />
    </SketchCollapsiblePanel>
  );
}

export default memo(SketchLayers);
