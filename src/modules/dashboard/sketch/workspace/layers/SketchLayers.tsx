"use client";
import { memo } from "react";

import { useMemo, useState, useSyncExternalStore } from "react";

import { GridList, useDragAndDrop } from "react-aria-components";

import type { SketchSession } from "@/modules/dashboard/sketch/application/editor/SketchSession";

import SketchLayerItem from "./SketchLayerItem";
import { SearchBar } from "st/components/Table";
import {
  applyLayerSelectionChange,
  getLayerList,
  getLayerName,
  isBlankListPointer,
  isReorderEnabled,
  reorderLayers,
  setLayerVisibility,
} from "./layersModel";

type Props = {
  session: SketchSession;
};

function SketchLayers({ session }: Props) {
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

  // Canvas: bottom -> top
  // Layers: top -> bottom
  const filteredItems = useMemo(
    () => getLayerList(items, search),
    [items, search],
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

  return (
    <div
      dir="rtl"
      className="border-border-subtle flex h-full min-h-0 w-[300px] flex-col border-r"
    >
      <div className="gap-16x flex flex-col">
        <div className="gap-16x bg-surface-inverse p-16x flex items-center justify-between">
          <span className="heading-b6 text-font-inverse">لایه‌ها</span>
          <span className="body-base text-font-inverse">
            {items.length} لایه
          </span>
        </div>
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

      <GridList
        aria-label="لایه‌های طراحی"
        items={filteredItems}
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
            onToggleVisibility={(id, visible) => {
              setLayerVisibility(session, id, visible);
            }}
          />
        )}
      </GridList>
    </div>
  );
}

export default memo(SketchLayers);
