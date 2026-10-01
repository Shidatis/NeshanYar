"use client";
import { ReactNode } from "react";
import { cn } from "st/utils/utils";
import { getValue, valueConvertor } from "../utils/tableUtils";
import {
  MobileCustomItem,
  MobileFieldItem,
  MobileLayoutItem,
} from "../types/Table.types";

interface IMobileFieldGridProps<T> {
  items: MobileLayoutItem<T>[];
  rowData: T;
  rowIndex: number;
  className?: string;
}

function isDivider(
  item: MobileLayoutItem<any>,
): item is { type: "divider" } {
  return item.type === "divider";
}

function isCustom<T>(item: MobileLayoutItem<T>): item is MobileCustomItem<T> {
  return item.type === "custom";
}

function FieldCell<T>({
  item,
  rowData,
  rowIndex,
}: {
  item: MobileFieldItem<T>;
  rowData: T;
  rowIndex: number;
}) {
  const value = getValue(rowData, item.field);
  const cols = item.cols ?? 1;
  const hasFormat =
    item.hasDateFormatter || item.hasSeparator || item.hasTime;

  const content: ReactNode = item.render
    ? item.render({ value, rowData, rowIndex })
    : hasFormat
      ? valueConvertor(value, {
          hasDateFormatter: item.hasDateFormatter,
          hasSeparator: item.hasSeparator,
          hasTime: item.hasTime,
        })
      : value == null || value === ""
        ? "—"
        : String(value);

  return (
    <div
      className={cn(
        "flex flex-col gap-2x items-start text-start",
        cols === 2 ? "col-span-2" : "col-span-1",
      )}
    >
      <span className="body-base text-font-neutral">{item.label}</span>
      <div className="body-base text-font-default w-full">{content}</div>
    </div>
  );
}

export function MobileFieldGrid<T>({
  items,
  rowData,
  rowIndex,
  className,
}: IMobileFieldGridProps<T>) {
  if (!items.length) return null;

  return (
    <div className={cn("grid grid-cols-2 gap-8x w-full", className)}>
      {items.map((item, index) => {
        if (isDivider(item)) {
          return (
            <div
              key={`divider-${index}`}
              className="border-border-subtle col-span-2 border-b"
              role="separator"
            />
          );
        }

        if (isCustom(item)) {
          const cols = item.cols ?? 2;
          return (
            <div
              key={`custom-${index}`}
              className={cn(cols === 2 ? "col-span-2" : "col-span-1")}
            >
              {item.render({ rowData, rowIndex })}
            </div>
          );
        }

        return (
          <FieldCell
            key={`field-${item.field ?? item.label}-${index}`}
            item={item}
            rowData={rowData}
            rowIndex={rowIndex}
          />
        );
      })}
    </div>
  );
}

export default MobileFieldGrid;
