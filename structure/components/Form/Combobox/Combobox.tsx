"use client";

import React, { useRef } from "react";
import { useOverlayTriggerState } from "react-stately";
import { useOverlayTrigger, Key } from "react-aria";
import { Input } from "react-aria-components";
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
  starColor?: "primary" | "accent" | "error" | "warning" | "info" | "success";
  hasPagination?: boolean;
  onScrollFetch?: VoidFunction;
  onSearch?: (search: string) => void;
  needFetchMore?: boolean;
  portal?: boolean;
  emptyAction?: ComboEmptyAction;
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
  emptyAction,
  groupClassName,
}: IComboBoxProps) {
  const [search, setSearch] = React.useState("");
  const triggerRef = useRef<HTMLDivElement>(null);

  const handleChangeSearch = (search: string) => {
    if (hasPagination) onSearch(search);
    setSearch(search);
  };

  const ComboState = useOverlayTriggerState({
    onOpenChange: (isOpen) => {
      if (!isOpen) setTimeout(() => handleChangeSearch(""), 150);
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

  return (
    <div className={cn("w-full", className)}>
      <FieldFrame
        label={label}
        Right={Right}
        Left={
          <>
            {emptyAction && !disabled && (
              <Button
                color="ghost"
                size="sm"
                className="h-7 w-7 shrink-0 !p-0"
                icon={emptyAction.icon ?? <IconAdd width={16} height={16} />}
                iconOnly
                aria-label="افزودن"
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                }}
                onPress={() => {
                  emptyAction.onAction(search);
                  if (emptyAction.closeOnAction !== false) ComboState.close();
                }}
              />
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
        groupClassName={groupClassName}
        groupOnClick={() => !disabled && ComboState.toggle()}
        description={description}
        errorMessage={errorMessage}
        ref={triggerRef}
        hasSub={hasSub}
        hasStar={hasStar}
        // starColor={starColor}
        onLabelClick={(e) => {
          e.preventDefault();
          if (!disabled) ComboState.toggle();
        }}
        clearValue={() => onChange(null)}
        hasClear={hasClear && value?.id != null}
      >
        <div className="gap-2x flex h-full w-full items-center select-none">
          <Input
            placeholder={placeholder}
            readOnly
            value={value?.label ?? ""}
          />
        </div>
      </FieldFrame>

      <ListBoxPopup
        {...overlayProps}
        state={ComboState}
        triggerRef={triggerRef}
        items={filtered}
        onSelect={(item) => {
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
      />
    </div>
  );
}
