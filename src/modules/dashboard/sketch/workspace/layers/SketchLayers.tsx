
"use client";

import { useMemo, useState } from "react";

import {
  GridList,
  useDragAndDrop,
} from "react-aria-components";

import { useSketchStore } from "../../store/Sketch.store";
import type { SketchItem } from "../../store/Sketch.types";

import SketchLayerItem from "./SketchLayerItem";
import { SearchBar } from "st/components/Table";

export default function SketchLayers() {
  const items = useSketchStore((state) => state.items);

  const selectedIds = useSketchStore(
    (state) => state.selectedIds
  );

  const setSelectedIds = useSketchStore(
    (state) => state.setSelectedIds
  );

  const setActiveTool = useSketchStore(
    (state) => state.setActiveTool
  );

  const reorderItems = useSketchStore(
    (state) => state.reorderItems
  );
  const setItemVisibility = useSketchStore(
    (state) => state.setItemVisibility
  );
  const clearSelection = useSketchStore(
    (state) => state.clearSelection
  )
  // Canvas: bottom -> top
  // Layers: top -> bottom
  const layers = useMemo(
    () => [...items].reverse(),
    [items]
  );

  const [search, setSearch] = useState<string>("");

  const filteredItems = useMemo(() => {
    return layers.filter((item) => {
      return item.name.toLowerCase().includes(search.toLowerCase());
    });
  }, [layers, search]);

  const { dragAndDropHooks } = useDragAndDrop<SketchItem>({
    getItems: (_keys, draggedItems) => {
      return draggedItems.map((item) => ({
        "text/plain": item.name || item.type,
      }));
    },

    onReorder(event) {
      const draggedKeys = [...event.keys];

      // This phase supports moving one layer at a time.
      if (draggedKeys.length !== 1) return;

      const activeId = String(draggedKeys[0]);
      const targetId = String(event.target.key);
      const position = event.target.dropPosition;

      if (
        position !== "before" &&
        position !== "after"
      ) {
        return;
      }

      reorderItems(activeId, targetId, position);
    },
  });

  return (
    <div
      dir="rtl"
      className="flex h-full min-h-0 flex-col w-[300px]"
    >
      <div className="flex flex-col gap-16x">
        <div className="flex items-center justify-between gap-16x bg-surface-inverse p-16x">
          <span className="heading-b6 text-font-inverse">لایه‌ها</span>
          <span className="body-base text-font-inverse">
            {items.length} لایه
          </span>
        </div>
        <div className="flex px-16x flex-col gap-8x">
          <SearchBar
            placeholder="جستجو بین لایه‌ها"
            onSearchChange={(value) => {
              setSearch(value || "");
            }}
            clear
          />
          <h6 className="heading-6 text-font-default">
            ساختار طرح
          </h6>
        </div>
      </div>

      <GridList
        aria-label="لایه‌های طراحی"
        items={filteredItems}
        selectionMode="single"
        selectedKeys={selectedIds.slice(0, 1)}
        onSelectionChange={(keys) => {
          if (keys === "all") return;

          const selected = [...keys].map(String);

          setSelectedIds(selected);

          if (selected.length > 0) {
            setActiveTool("select");
          }
        }}
        onPointerDown={
          (e)=>
          {            
            if(e.target === e.currentTarget){
              clearSelection();
            }
          }
        }
        dragAndDropHooks={dragAndDropHooks}
        className="flex min-h-0 flex-1 flex-col gap-8x overflow-y-auto py-8x px-16x outline-none"
        renderEmptyState={() => (
          <p className="body-base p-16x text-center text-font-error">
            {items.length === 0
              ? "هنوز لایه‌ای ایجاد نشده است."
              : "لایه‌ای با این مشخصات یافت نشد."}
          </p>
        )}
      >
        
          
          {(item) => (
            <SketchLayerItem item={item} onSetVisibility={(id, visible) => {
              setItemVisibility(id, visible);
            }}/>
          )}
        
      </GridList>
    </div>
  );
}
