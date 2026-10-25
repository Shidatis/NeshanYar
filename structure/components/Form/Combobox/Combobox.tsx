
"use client";

import React, { useEffect, useRef, useState } from "react";
import { useOverlayTriggerState } from "react-stately";
import { useOverlayTrigger, type Key } from "react-aria";
import { Input, ColorSwatch } from "react-aria-components";

import ListBoxPopup from "./ListBoxPopup";
import FieldFrame from "../FieldFrame";
import type { DefaultFieldProps } from "st/types/elementTypes";
import { cn } from "st/utils/utils";
import { IconAltArrowDown } from "icons";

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
  actionLabel: React.ReactNode | ((search: string) => React.ReactNode);
  onAction: (search: string) => void;
  icon?: React.ReactNode;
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
  starColor?:
    | "primary"
    | "accent"
    | "error"
    | "warning"
    | "info"
    | "success";
  hasPagination?: boolean;
  onScrollFetch?: VoidFunction;
  onSearch?: (search: string) => void;
  needFetchMore?: boolean;
  portal?: boolean;
  emptyAction?: ComboEmptyAction;
  onPreview?: (item: ComboOption | null) => void;
  allowCustomValue?: boolean;
  parseCustomValue?: (value: string) => ComboOption | null;
  colorOnly?: boolean;
  labelClassName?: string;
}

export default function Combobox({
  items = [],
  value,
  onChange,
  placeholder,
  isDisabled,
  label,
  Right,
  Left,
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
  emptyAction,
  onPreview,
  allowCustomValue = false,
  parseCustomValue,
  colorOnly = false,
  labelClassName,
}: IComboBoxProps) {
  const [search, setSearch] = useState("");
  const [draft, setDraft] = useState(value?.label ?? "");

  const triggerRef = useRef<HTMLDivElement>(null);
  const searchTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const disabled = state === "disabled" || isDisabled;

  // Keep custom input synchronized, including after Clear.
  useEffect(() => {
    const timer = setTimeout(() => {
      setDraft(value?.label ?? "");
    }, 0);

    return () => clearTimeout(timer);
  }, [value?.id, value?.label]);

  useEffect(() => {
    return () => {
      if (searchTimerRef.current !== null) {
        clearTimeout(searchTimerRef.current);
      }
    };
  }, []);

  const handleChangeSearch = (text: string) => {
    if (hasPagination) {
      onSearch?.(text);
    }

    setSearch(text);
  };

  const ComboState = useOverlayTriggerState({
    onOpenChange: (isOpen) => {
      if (!isOpen) {
        onPreview?.(null);
        setDraft(value?.label ?? "");

        if (searchTimerRef.current !== null) {
          clearTimeout(searchTimerRef.current);
        }

        searchTimerRef.current = setTimeout(() => {
          handleChangeSearch("");
          searchTimerRef.current = null;
        }, 150);
      } else {
        if (searchTimerRef.current !== null) {
          clearTimeout(searchTimerRef.current);
          searchTimerRef.current = null;
        }

        onOpen?.();
      }
    },
  });

  const { overlayProps } = useOverlayTrigger(
    { type: "listbox" },
    ComboState,
    triggerRef
  );

  const commitDraft = () => {
    const option = parseCustomValue?.(draft.trim()) ?? null;

    if (!option) {
      setDraft(value?.label ?? "");
      onPreview?.(null);
      return;
    }

    onChange(option);
    setDraft(option.label);
    onPreview?.(null);
    ComboState.close();
  };

  const handleDraftChange = (text: string) => {
    setDraft(text);

    const option = parseCustomValue?.(text) ?? null;
    onPreview?.(option);
  };

  const handleClear = () => {
    onPreview?.(null);
    setDraft("");
    onChange(null);

    if (ComboState.isOpen) {
      ComboState.close();
    }
  };

  const filtered = hasPagination
    ? items
    : items.filter((item) =>
        item.label.toLowerCase().includes(search.toLowerCase())
      );

  return (
    <div className={cn("w-full", className)}>
      <FieldFrame
        label={label}
        labelClassName={labelClassName}
        Right={Right}
        Left={
          <div className="flex items-center gap-2x">
            {Left}

            {!disabled && (
              <button
                type="button"
                tabIndex={-1}
                className={cn(
                  "animate-in cursor-pointer duration-150",
                  ComboState.isOpen ? "rotate-180" : ""
                )}
                aria-label="باز کردن لیست"
              >
                <IconAltArrowDown />
              </button>
            )}
          </div>
        }
        state={state}
        size={size}
        groupOnClick={() => {
          if (!disabled) {
            ComboState.toggle();
          }
        }}
        description={description}
        errorMessage={errorMessage}
        ref={triggerRef}
        hasSub={hasSub}
        hasStar={hasStar}
        onLabelClick={(event) => {
          event.preventDefault();

          if (!disabled) {
            ComboState.toggle();
          }
        }}
        clearValue={handleClear}
        hasClear={!disabled && hasClear && value?.id != null}
      >
        <div className="gap-2x flex h-full w-full items-center select-none">
          {colorOnly && value?.color && (
            <ColorSwatch
              color={value.color as string}
              className="h-24x w-full shrink-0 rounded-4r border border-border-subtle"
            />
          )}

          {!colorOnly && (
            <Input
              placeholder={placeholder}
              readOnly={!allowCustomValue}
              inputMode={allowCustomValue ? "decimal" : undefined}
              value={
                allowCustomValue
                  ? draft
                  : value?.label ?? ""
              }
              onChange={(event) => {
                if (allowCustomValue) {
                  handleDraftChange(event.target.value);
                }
              }}
              onFocus={() => {
                if (allowCustomValue && !disabled) {
                  ComboState.open();
                }
              }}
              onClick={(event) => {
                if (allowCustomValue) {
                  event.stopPropagation();
                }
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
        onEmptyAction={() => {
          emptyAction?.onAction(search);

          if (emptyAction?.closeOnAction !== false) {
            ComboState.close();
          }
        }}
        onPreview={onPreview}
        colorOnly={colorOnly}
      />
    </div>
  );
}
