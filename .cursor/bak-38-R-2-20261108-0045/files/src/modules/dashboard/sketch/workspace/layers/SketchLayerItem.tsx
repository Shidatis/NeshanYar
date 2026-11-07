
"use client";

import { GridListItem } from "react-aria-components";

import type { SketchItem } from "@/modules/dashboard/sketch/domain/documents";
import { cn } from "st/utils/utils";
import { getSketchElementMeta } from "../../utils/SketchElementMeta";
import Button from "st/components/Button";
import { IconEye, IconEyeClosed } from "icons";
import { getLayerName } from "./layersModel";

type Props = {
  item: SketchItem;
};




export default function SketchLayerItem({ item }: Props) {
  const { label, icon } = getSketchElementMeta(String(item.type), "layer");

  const name = getLayerName(item);

  const isVisible = item.visible !== false;

  return (
    <GridListItem
      id={item.id}
      textValue={name}
      className={({ isSelected, isFocusVisible }) =>
        cn(
          "flex w-full items-center justify-between gap-8x group transition-all duration-300",
          "rounded-8r border p-8x",
          "cursor-pointer outline-none",
          "border-border-subtle",
          "bg-surface-defaultWhite hover:bg-surface-default",
          isSelected &&
            "border-border-brand bg-surface-default",
          isFocusVisible &&
            "ring-2 ring-primary-500",
        )
      }
    >
      {({ isSelected }) => (
        <>
          <div className="flex items-center gap-8x">
            <span
              aria-hidden="true"
              className={cn("flex shrink-0 items-center justify-center p-8x border border-border-subtle rounded-8r text-font-default! group-hover:bg-surface-defaultWhite",isSelected && "bg-surface-defaultWhite border-border-brand")}
            >
              {icon}
            </span>

            <div className="flex flex-col">
              <h6
                className={cn(
                  "heading-6 text-font-default",
                  isSelected && "text-font-brand"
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
            className={cn("w-8 h-8 group-hover:bg-surface-subtle transition-all duration-300", isSelected && "bg-surface-subtle")}
            icon={isVisible ? <IconEyeClosed color="" width={18} height={18} /> : <IconEye width={18} height={18} />}
            aria-label={
              isVisible
                ? `مخفی کردن ${name}`
                : `نمایش ${name}`
            }
            // Visibility is disabled until stage 38-R-2
            // (no legacy store mutation).
            isDisabled
          />
        </>
      )}
    </GridListItem>
  );
}
