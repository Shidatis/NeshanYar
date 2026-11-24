"use client";

import { GridListItem } from "react-aria-components";

import type { SketchItem } from "@/modules/dashboard/sketch/domain/documents";
import { cn } from "st/utils/utils";
import { getSketchElementMeta } from "@/modules/dashboard/sketch/utils/SketchElementMeta";
import Button from "st/components/Button";
import { IconEye, IconEyeClosed } from "icons";
import { getLayerName } from "./layersModel";

type Props = {
  item: SketchItem;
  onToggleVisibility: (id: string, visible: boolean) => void;
};

export default function SketchLayerItem({ item, onToggleVisibility }: Props) {
  const { label, icon } = getSketchElementMeta(String(item.type), "layer");

  const name = getLayerName(item);

  const isVisible = item.visible !== false;

  return (
    <GridListItem
      id={item.id}
      textValue={name}
      className={({ isSelected, isFocusVisible }) =>
        cn(
          "gap-8x group flex w-full items-center justify-between transition-all duration-300",
          "rounded-8r p-8x border",
          "cursor-pointer outline-none",
          "border-border-subtle",
          "bg-surface-defaultWhite hover:bg-surface-default",
          isSelected && "border-border-brand bg-surface-default",
          isFocusVisible && "ring-primary-500 ring-2",
        )
      }
    >
      {({ isSelected }) => (
        <>
          <div className="gap-8x flex items-center">
            {/* {allowsDragging && (
              // React Aria drag handle (keyboard / screen reader).
              // Pointer drag works on the row; eye and row selection
              // stay independent.
              <AriaButton
                slot="drag"
                aria-label={`جابه‌جایی ${name}`}
                className="text-font-neutral flex shrink-0 cursor-grab items-center justify-center outline-none"
              >
                <IconHamburgerMenu width={14} height={14} />
              </AriaButton>
            )} */}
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
                {label} - {isVisible ? "قابل مشاهده" : "مخفی"}
              </p>
            </div>
          </div>

          <Button
            color="ghost"
            className={cn(
              "group-hover:bg-surface-subtle h-8 w-8 transition-all duration-300",
              isSelected && "bg-surface-subtle",
            )}
            icon={
              isVisible ? (
                <IconEyeClosed color="" width={18} height={18} />
              ) : (
                <IconEye width={18} height={18} />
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
