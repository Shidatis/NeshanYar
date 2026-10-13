"use client";

import React, { useEffect, useRef, useState } from "react";
import { IconMagnifer } from "icons";
import Button from "st/components/Button";
import { useClickOutside } from "st/hooks/useClickOutside";
import { cn } from "st/utils/utils";
import type { ITextInputProps } from "./TextInput";

const sizeClass = {
  sm: "h-[46px]",
  md: "h-[54px]",
  lg: "h-[62px]",
  auto: "h-[46px]",
} as const;

const buttonSizeClass = {
  sm: "!h-9 !w-9",
  md: "!h-10.5 !w-10.5",
  lg: "!h-12 !w-12",
  auto: "!h-9 !w-9",
} as const;

/** عرض حالت بسته = border(2) + pad(8) + دکمه */
const collapsedWidthPx = {
  sm: 46,
  md: 54,
  lg: 62,
  auto: 46,
} as const;

const buttonReservePx = {
  sm: 36 + 8,
  md: 42 + 8,
  lg: 48 + 8,
  auto: 36 + 8,
} as const;

const EXPANDED_MAX_PX = 384;

export interface ISearchExpandProps extends Omit<
  ITextInputProps,
  "onChange" | "value" | "Left" | "Right" | "size"
> {
  value?: string;
  onChange?: (value?: string) => void;
  onSearch?: (value?: string) => void;
  defaultExpanded?: boolean;
  expanded?: boolean;
  onExpandedChange?: (expanded: boolean) => void;
  closeOnOutsideClick?: boolean;
  size?: "sm" | "md" | "lg" | "auto";
}

const getExpandedWidth = (anchor: HTMLElement, collapsedPx: number) => {
  const row = anchor.closest("[data-search-expand-row]") as HTMLElement | null;
  const rowRect = (row ?? anchor.parentElement)?.getBoundingClientRect();
  const anchorRect = anchor.getBoundingClientRect();
  if (!rowRect) return EXPANDED_MAX_PX;

  const isRTL = getComputedStyle(anchor).direction === "rtl";
  // پنل به end چسبیده و به سمت start باز می‌شود
  const available = isRTL
    ? rowRect.right - anchorRect.left
    : anchorRect.right - rowRect.left;

  return Math.max(collapsedPx, Math.min(available, EXPANDED_MAX_PX));
};

const SearchExpand: React.FC<ISearchExpandProps> = ({
  value,
  onChange,
  onSearch,
  defaultExpanded = false,
  expanded: expandedProp,
  onExpandedChange,
  closeOnOutsideClick = true,
  placeholder = "جستجو کنید...",
  className,
  size = "sm",
  isDisabled,
  ...rest
}) => {
  const isControlled = expandedProp !== undefined;
  const [innerExpanded, setInnerExpanded] = useState(defaultExpanded);
  const [innerValue, setInnerValue] = useState(value);
  const anchorRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const isExpanded = isControlled ? expandedProp : innerExpanded;
  const heightClass = sizeClass[size];
  const buttonClass = buttonSizeClass[size];
  const collapsedPx = collapsedWidthPx[size];
  const reservePx = buttonReservePx[size];
  const [widthPx, setWidthPx] = useState<any>(collapsedPx);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setInnerValue(value);
  }, [value]);

  useEffect(() => {
    if (!isExpanded) return;
    const id = window.setTimeout(() => inputRef.current?.focus(), 200);
    return () => window.clearTimeout(id);
  }, [isExpanded]);

  useEffect(() => {
    const el = anchorRef.current;

    if (!isExpanded) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setWidthPx(collapsedPx);
      return;
    }

    const measure = () => {
      if (!el) {
        setWidthPx(EXPANDED_MAX_PX);
        return;
      }
      setWidthPx(getExpandedWidth(el, collapsedPx));
    };

    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [isExpanded, collapsedPx]);

  const setExpanded = (next: boolean) => {
    if (!isControlled) setInnerExpanded(next);
    onExpandedChange?.(next);
  };

  useClickOutside({
    ref: panelRef as React.RefObject<HTMLElement>,
    enabled: closeOnOutsideClick && isExpanded,
    handler: () => setExpanded(false),
  });

  const handleChange = (next?: string) => {
    setInnerValue(next);
    onChange?.(next);
  };

  const handleSearchPress = () => {
    if (isDisabled) return;
    if (!isExpanded) {
      setExpanded(true);
      return;
    }
    onSearch?.(innerValue);
  };

  return (
    <div
      ref={anchorRef}
      className={cn("relative shrink-0", heightClass)}
      style={{ width: collapsedPx }}
    >
      <div
        ref={panelRef}
        onClick={() => {
          if (!isExpanded && !isDisabled) setExpanded(true);
        }}
        style={{ width: widthPx }}
        className={cn(
          "absolute inset-y-0 end-0 z-19 flex items-center overflow-hidden rounded-8r border bg-surface-defaultWhite shadow-sm",
          "border-border-subtle",
          "transition-[width] duration-[420ms] ease-[cubic-bezier(0.22,1,0.36,1)]",
          isExpanded
            ? "ps-4x focus-within:border-border-brandSubtle focus-within:shadow-focus"
            : "cursor-pointer",
          isDisabled && "pointer-events-none opacity-55",
          className,
        )}
      >
        <div
          className={cn(
            "flex h-full min-w-0 flex-1 items-center gap-4x overflow-hidden whitespace-nowrap",
            "transition-opacity duration-200 ease-out",
            isExpanded
              ? "opacity-100 delay-100"
              : "pointer-events-none w-0 flex-none opacity-0 delay-0",
          )}
          style={isExpanded ? { paddingInlineEnd: reservePx } : undefined}
        >
          <IconMagnifer
            width={20}
            height={20}
            className="text-font-neutral shrink-0"
            aria-hidden
          />
          <input
            ref={inputRef}
            type="text"
            value={innerValue ?? ""}
            disabled={isDisabled || !isExpanded}
            placeholder={placeholder}
            aria-hidden={!isExpanded}
            tabIndex={isExpanded ? 0 : -1}
            className="body-base text-font-default placeholder:text-font-neutral h-full w-full min-w-0 bg-transparent outline-none"
            onChange={(e) => handleChange(e.target.value)}
            onKeyDown={(e) => {
              rest.onKeyDown?.(e);
              if (e.key === "Enter") {
                e.preventDefault();
                onSearch?.(innerValue);
              }
              if (e.key === "Escape") {
                e.preventDefault();
                setExpanded(false);
              }
            }}
          />
        </div>

        <div className="pointer-events-auto absolute inset-y-4x end-4x flex items-center justify-center">
          <Button
            color="primary"
            size="sm"
            iconOnly
            isDisabled={isDisabled}
            icon={
              <IconMagnifer width={18} height={18} className="text-white" />
            }
            onPress={handleSearchPress}
            aria-label={isExpanded ? "جستجو" : "باز کردن جستجو"}
            aria-expanded={isExpanded}
            className={cn("!min-h-0 !px-0 shrink-0", buttonClass)}
          />
        </div>
      </div>
    </div>
  );
};

export default SearchExpand;
