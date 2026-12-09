"use client";

import type { PointerEvent } from "react";
import { Button as AriaButton, GridListItem } from "react-aria-components";

import type { SketchItem } from "@/modules/dashboard/sketch/domain/documents";
import { cn } from "st/utils/utils";
import { getSketchElementMeta } from "@/modules/dashboard/sketch/utils/SketchElementMeta";
import Button from "st/components/Button";
import {
  IconEye,
  IconEyeClosed,
  IconHamburgerMenu,
  IconAltArrowDown,
} from "icons";
import { getLayerName } from "./layersModel";

type Props = {
  item: SketchItem;
  displayName?: string;
  depth?: number;
  memberCount?: number;
  expanded?: boolean;
  onToggleExpanded?: () => void;
  onTouchDragStart?: (
    event: PointerEvent<HTMLButtonElement>,
    id: string,
  ) => void;
  dropPosition?: "before" | "after";
  onToggleVisibility: (id: string, visible: boolean) => void;
};

export default function SketchLayerItem({
  item,
  onToggleVisibility,
  onTouchDragStart,
  dropPosition,
  displayName,
  depth = 0,
  memberCount = 0,
  expanded = false,
  onToggleExpanded,
}: Props) {
  const { label, icon } = getSketchElementMeta(String(item.type), "layer");

  const name = displayName ?? getLayerName(item);

  const isVisible = item.visible !== false;

  return (
    <GridListItem
      id={item.id}
      data-sketch-layer-id={item.id}
      textValue={name}
      style={{ paddingInlineStart: 8 + Math.min(depth, 6) * 16 }}
      className={({ isSelected, isFocusVisible }) =>
        cn(
          "gap-8x group flex w-full items-center justify-between transition-all duration-300",
          "rounded-8r p-8x border",
          "cursor-pointer outline-none",
          "border-border-subtle",
          "bg-surface-defaultWhite hover:bg-surface-default",
          isSelected && "border-border-brand bg-surface-default",
          dropPosition === "before" && "border-t-primary-500 border-t-2",
          dropPosition === "after" && "border-b-primary-500 border-b-2",
          isFocusVisible && "ring-primary-500 ring-2",
        )
      }
    >
      {({ isSelected, allowsDragging }) => (
        <>
          <div className="gap-8x flex items-center">
            {item.type === "group" && (
              <AriaButton
                aria-label={`${expanded ? "بستن" : "باز کردن"} ${name}`}
                aria-expanded={expanded}
                onPress={onToggleExpanded}
                className="flex size-8 shrink-0 items-center justify-center rounded-md"
              >
                <IconAltArrowDown
                  width={16}
                  height={16}
                  className={expanded ? "" : "rotate-90"}
                />
              </AriaButton>
            )}
            {allowsDragging && (
              <AriaButton
                slot="drag"
                onPointerDown={(event) => onTouchDragStart?.(event, item.id)}
                aria-label={`جابه‌جایی ${name}`}
                className="text-font-neutral focus-ring flex size-8 shrink-0 cursor-grab touch-none items-center justify-center rounded-md lg:hidden"
              >
                <IconHamburgerMenu width={14} height={14} />
              </AriaButton>
            )}
            <span
              aria-hidden="true"
              className={cn(
                "p-8x border-border-subtle rounded-8r text-font-default! group-hover:bg-surface-defaultWhite flex shrink-0 items-center justify-center border",
                isSelected && "bg-surface-defaultWhite border-border-brand",
              )}
            >
              {icon}
            </span>

            <div className="flex flex-col">
              <h6
                className={cn(
                  "heading-6 text-font-default",
                  isSelected && "text-font-brand",
                )}
              >
                {name}
              </h6>

              <p className="body-base text-font-neutral">
                {item.type === "group" ? `${memberCount} عضو` : label} -{" "}
                {isVisible ? "قابل مشاهده" : "مخفی"}
              </p>
            </div>
          </div>

          <Button
            color="ghost"
            variant="outlined"
            className={cn(
              "group-hover:bg-surface-subtle h-8 w-8 shadow-sm transition-all duration-300",
              isSelected && "bg-surface-subtle",
            )}
            icon={
              isVisible ? (
                <IconEye color="" width={18} height={18} />
              ) : (
                <IconEyeClosed width={18} height={18} />
              )
            }
            aria-label={isVisible ? `مخفی کردن ${name}` : `نمایش ${name}`}
            // RAC Button inside a GridListItem: press does not
            // trigger row selection; reachable by keyboard (arrow
            // into the row's controls, Enter/Space).
            onPress={() => onToggleVisibility(item.id, !isVisible)}
          />
        </>
      )}
    </GridListItem>
  );
}
