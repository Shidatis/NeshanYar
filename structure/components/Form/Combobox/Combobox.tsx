"use client";

import React, { useRef } from "react";
import { useOverlayTriggerState } from "react-stately";
import { useOverlayTrigger, Key } from "react-aria";
import { Input, ColorSwatch } from "react-aria-components";
import ListBoxPopup from "./ListBoxPopup";
import FieldFrame from "../FieldFrame";
import Button from "st/components/Button";
import { DefaultFieldProps } from "st/types/elementTypes";
import { cn } from "st/utils/utils";
import { IconAdd, IconAltArrowDown } from "icons";

export type ComboOption = {
  id: Key;
  label: string;
  isDefault?: boolean;
  isDisabled?: boolean;
  [key: string]: unknown;
};

export type ComboEmptyAction = {
  title?: React.ReactNode | ((search: string) => React.ReactNode);
  description?: React.ReactNode | ((search: string) => React.ReactNode);
  onAction: (search: string) => void;
  icon?: React.ReactNode;
  tooltip?: string;
  closeOnAction?: boolean;
};

interface IComboBoxProps extends DefaultFieldProps {
  items?: ComboOption[];
  value?: ComboOption | null;
  onChange: (value: ComboOption | null) => void;
  placeholder?: string;
  canSearch?: boolean;
  onOpen?: () => void;
  isLoading?: boolean;
  isError?: boolean;
  hasPagination?: boolean;
  onScrollFetch?: VoidFunction;
  onSearch?: (search: string) => void;
  needFetchMore?: boolean;
  portal?: boolean;
  emptyAction?: ComboEmptyAction;
  onPreview?: (option: ComboOption | null) => void;
  allowCustomValue?: boolean;
  parseCustomValue?: (input: string) => ComboOption | null;
  colorOnly?: boolean;
  labelClassName?: string;
  // Left?: React.ReactNode;
}

export default function Combobox({
  items = [],
  value,
  onChange,
  placeholder,
  isDisabled,
  label,
  Right,
  state = isDisabled ? "disabled" : "default",
  size,
  description,
  errorMessage,
  className,
  canSearch = false,
  hasSub,
  isLoading,
  isError,
  onOpen,
  hasClear = true,
  hasStar,
  hasPagination,
  onScrollFetch,
  onSearch,
  needFetchMore,
  portal,
  // Left,
  emptyAction,
  onPreview,
  allowCustomValue = false,
  parseCustomValue,
  colorOnly = false,
  labelClassName,
  starColor = "default",
}: IComboBoxProps) {
  const [search, setSearch] = React.useState("");
  const [draft, setDraft] = React.useState(value?.label ?? "");

  // Sync typed value with external changes, including Clear and Reset.
  React.useEffect(() => {
    const timer = setTimeout(() => setDraft(value?.label ?? ""), 0);
    return () => clearTimeout(timer);
  }, [value?.id, value?.label]);
  const triggerRef = useRef<HTMLDivElement>(null);

  const handleChangeSearch = (search: string) => {
    if (hasPagination) onSearch?.(search);
    setSearch(search);
  };

  const ComboState = useOverlayTriggerState({
    onOpenChange: (isOpen) => {
      if (!isOpen) {
        onPreview?.(null);
        setDraft(value?.label ?? "");
        setTimeout(() => handleChangeSearch(""), 150);
      }
      if (isOpen) onOpen?.();
    },
  });

  const { overlayProps } = useOverlayTrigger(
    { type: "listbox" },
    ComboState,
    triggerRef,
  );

  const filtered = hasPagination
    ? items
    : items.filter((i) => i.label.toLowerCase().includes(search.toLowerCase()));

  const disabled = state === "disabled" || isDisabled;

  const commitDraft = () => {
    const option = parseCustomValue?.(draft.trim()) ?? null;
    if (!option) {
      setDraft(value?.label ?? "");
      onPreview?.(null);
      return;
    }
    onPreview?.(null);
    onChange(option);
    setDraft(option.label);
    ComboState.close();
  };

  const handleDraftChange = (text: string) => {
    setDraft(text);
    onPreview?.(parseCustomValue?.(text) ?? null);
  };

  const clearValue = () => {
    onPreview?.(null);
    setDraft("");
    onChange(null);
    if (ComboState.isOpen) ComboState.close();
  };

  return (
    <div className={cn("w-full", className)}>
      <FieldFrame
        label={label}
        labelClassName={labelClassName}
        Right={Right}
        Left={
          <>
            {emptyAction && !disabled && (
              <span className="group/empty-action relative inline-flex shrink-0">
                <Button
                  color="ghost"
                  size="sm"
                  className="h-7 w-7 shrink-0 !p-0"
                  icon={emptyAction.icon ?? <IconAdd width={16} height={16} />}
                  iconOnly
                  aria-label={emptyAction.tooltip ?? "افزودن"}
                  type="button"
                  onClick={(event) => {
                    event.stopPropagation();
                  }}
                  onPress={() => {
                    emptyAction.onAction(search);
                    if (emptyAction.closeOnAction !== false) ComboState.close();
                  }}
                />
                <span
                  role="tooltip"
                  className={cn(
                    "body-xs pointer-events-none absolute bottom-[calc(100%+6px)] left-1/2 z-50 -translate-x-1/2",
                    "rounded-8r px-8x py-4x bg-neutral-900 whitespace-nowrap text-white shadow-sm",
                    "opacity-0 transition-opacity duration-150",
                    "group-focus-within/empty-action:opacity-100 group-hover/empty-action:opacity-100",
                  )}
                >
                  {emptyAction.tooltip ?? "افزودن"}
                </span>
              </span>
            )}
            {!isDisabled && (
              <button
                type="button"
                tabIndex={-1}
                className={cn(
                  "animate-in cursor-pointer duration-150",
                  ComboState.isOpen ? "rotate-180" : "",
                )}
                aria-label="combobox chervon"
              >
                <IconAltArrowDown />
              </button>
            )}
          </>
        }
        state={state}
        size={size}
        groupOnClick={() => !disabled && ComboState.toggle()}
        groupOnMouseDownCapture={(event) => {
          if (canSearch && !allowCustomValue) event.preventDefault();
        }}
        description={description}
        errorMessage={errorMessage}
        ref={triggerRef}
        hasSub={hasSub}
        hasStar={hasStar}
        starColor={starColor}
        onLabelClick={(e) => {
          e.preventDefault();
          if (!disabled) ComboState.toggle();
        }}
        clearValue={clearValue}
        hasClear={hasClear && value?.id != null}
      >
        <div className="gap-2x flex h-full w-full items-center select-none">
          {colorOnly && typeof value?.color === "string" && (
            <ColorSwatch
              color={value.color}
              className="h-24x rounded-4r border-border-subtle w-full shrink-0 border"
            />
          )}
          {!colorOnly && (
            <Input
              placeholder={placeholder}
              readOnly={!allowCustomValue}
              inputMode={allowCustomValue ? "decimal" : undefined}
              value={allowCustomValue ? draft : (value?.label ?? "")}
              onChange={(event) => {
                if (allowCustomValue) handleDraftChange(event.target.value);
              }}
              onFocus={() => {
                if (allowCustomValue && !disabled) ComboState.open();
              }}
              onClick={(event) => {
                if (allowCustomValue) event.stopPropagation();
              }}
              onKeyDown={(event) => {
                if (!allowCustomValue) return;
                if (event.key === "Enter") {
                  event.preventDefault();
                  event.stopPropagation();
                  commitDraft();
                }
                if (event.key === "Escape") {
                  event.preventDefault();
                  event.stopPropagation();
                  setDraft(value?.label ?? "");
                  onPreview?.(null);
                  ComboState.close();
                }
              }}
            />
          )}
        </div>
      </FieldFrame>

      <ListBoxPopup
        {...overlayProps}
        state={ComboState}
        triggerRef={triggerRef}
        items={filtered}
        onSelect={(item) => {
          onPreview?.(null);
          onChange(item);
          ComboState.close();
        }}
        onPreview={onPreview}
        colorOnly={colorOnly}
        search={search}
        setSearch={handleChangeSearch}
        isLoading={isLoading}
        isError={isError}
        isEmpty={filtered.length === 0}
        canSearch={canSearch}
        selectedKey={value?.id}
        hasPagination={hasPagination}
        onScrollFetch={onScrollFetch}
        needFetchMore={needFetchMore}
        portal={portal}
        emptyAction={emptyAction}
      />
    </div>
  );
}
