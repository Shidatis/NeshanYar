"use client";
import { ReactNode, useState, isValidElement } from "react";
import Image from "next/image";
import { IconAltArrowDown, IconAltArrowUp } from "icons";
import Button from "st/components/Button";
import Badge from "st/components/Badge";
import { cn } from "st/utils/utils";
import MobileCard from "./MobileCard";
import MobileFieldGrid from "./MobileFieldGrid";
import SelectionCheckbox from "../TableRelated/SelectionCheckbox";
import { getValue, valueConvertor } from "../utils/tableUtils";
import {
  MobileCardConfig,
  MobileFieldParams,
  ValueFormatOptions,
} from "../types/Table.types";

export interface IMobileConfigCardProps<T extends Record<string, any>> {
  item: T;
  index: number;
  config: MobileCardConfig<T>;
  isSelected?: boolean;
  onSelectionChange?: (isSelected: boolean) => void;
  className?: string;
  defaultOpen?: boolean;
  openLabel?: string;
  closeLabel?: string;
}

function resolveSlot<T>(
  slot: string | ((row: T, index: number) => ReactNode) | undefined,
  row: T,
  index: number,
): ReactNode | null {
  if (slot == null) return null;
  if (typeof slot === "function") return slot(row, index);
  return slot;
}

function resolveFieldValue<T>(
  field: (keyof T & string) | undefined,
  render: ((params: MobileFieldParams<T>) => ReactNode) | undefined,
  rowData: T,
  rowIndex: number,
  format?: ValueFormatOptions,
): ReactNode {
  const value = getValue(rowData, field);
  if (render) return render({ value, rowData, rowIndex });
  if (format?.hasDateFormatter || format?.hasSeparator || format?.hasTime) {
    return valueConvertor(value, format);
  }
  if (value == null || value === "") return null;
  return String(value);
}

function renderBadge(content: ReactNode): ReactNode {
  if (content == null || content === false) return null;
  if (isValidElement(content)) return content;
  return (
    <Badge
      color="accent"
      variant="filled"
      shape="default"
      size="sm"
      className="w-full justify-center"
    >
      {content}
    </Badge>
  );
}

function renderImage(content: ReactNode): ReactNode {
  if (content == null || content === false) return null;
  if (isValidElement(content)) return content;
  if (typeof content === "string") {
    return (
      <div className="rounded-6r relative h-[100px] w-full overflow-hidden">
        <Image
          src={content}
          alt=""
          fill
          sizes="(max-width: 640px) 100vw, 50vw"
          className="object-cover"
        />
      </div>
    );
  }
  return content;
}

function MobileConfigCard<T extends Record<string, any>>({
  item,
  index,
  config,
  isSelected,
  onSelectionChange,
  className,
  defaultOpen = false,
  openLabel = "جزئیات",
  closeLabel = "بستن جزئیات",
}: IMobileConfigCardProps<T>) {
  const [open, setOpen] = useState(defaultOpen);
  const showCheckbox = typeof onSelectionChange === "function";
  const hasExpanded = !!(config.expanded?.length || config.footer);

  const titleNode = resolveFieldValue(
    config.title.field,
    config.title.render,
    item,
    index,
    config.title,
  );

  const subtitleValue = config.subtitle
    ? resolveFieldValue(
        config.subtitle.field,
        config.subtitle.render,
        item,
        index,
        config.subtitle,
      )
    : null;

  const badgeNode = renderBadge(resolveSlot(config.badge, item, index));
  const imageNode = renderImage(resolveSlot(config.image, item, index));

  return (
    <MobileCard
      className={cn(
        "border-border-subtle bg-surface-defaultWhite rounded-16r overflow-hidden border p-0",
        className,
      )}
    >
      {(badgeNode ||
        imageNode ||
        titleNode ||
        subtitleValue ||
        showCheckbox) && (
        <div className="border-border-subtle bg-surface-brandSubtle gap-16x p-16x flex flex-col border-b border-dashed">
          {badgeNode}
          {(imageNode || titleNode || subtitleValue || showCheckbox) && (
            <div className="gap-8x flex flex-col">
              {imageNode}
              {(titleNode || subtitleValue || showCheckbox) && (
                <div className="gap-16x  flex items-center">
                  <div className="gap-2x flex min-w-0 flex-1 flex-col">
                    {titleNode != null && (
                      <span className="body-base text-font-default truncate">
                        {titleNode}
                      </span>
                    )}
                    {config.subtitle && subtitleValue != null && (
                      <span className="body-base text-font-neutral truncate">
                        {config.subtitle.label
                          ? `${config.subtitle.label}:`
                          : null}
                        {subtitleValue}
                      </span>
                    )}
                  </div>
                  {showCheckbox && (
                    <SelectionCheckbox
                      label="انتخاب ردیف"
                      isSelected={isSelected}
                      onChange={onSelectionChange}
                      className="w-auto shrink-0"
                    />
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {!!config.summary?.length && (
        <div className="p-16x">
          <MobileFieldGrid
            items={config.summary}
            rowData={item}
            rowIndex={index}
          />
        </div>
      )}

      {hasExpanded && (
        <div
          className={cn(
            "grid transition-[grid-template-rows] duration-500 ease-in-out",
            open ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
          )}
        >
          <div className="min-h-0 overflow-hidden">
            <div className="border-border-default bg-surface-default gap-16x p-16x flex flex-col border-t border-dashed">
              {!!config.expanded?.length && (
                <MobileFieldGrid
                  items={config.expanded}
                  rowData={item}
                  rowIndex={index}
                  className="gap-16x"
                />
              )}
              {config.footer?.({ rowData: item, rowIndex: index })}
            </div>
          </div>
        </div>
      )}

      {hasExpanded && (
        <div className="border-border-subtle p-16x flex flex-col border-t border-dashed">
          <Button
            variant="default"
            color="ghost"
            shape="default"
            className="bg-surface-subtle text-font-default rounded-8r px-16x w-full border-none"
            onPress={() => setOpen((prev) => !prev)}
            iconLeft={open ? <IconAltArrowUp /> : <IconAltArrowDown />}
          >
            {open ? closeLabel : openLabel}
          </Button>
        </div>
      )}
    </MobileCard>
  );
}

export default MobileConfigCard;
