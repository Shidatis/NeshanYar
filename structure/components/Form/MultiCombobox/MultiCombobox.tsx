"use client";

import React, { useRef } from "react";
import { useOverlayTriggerState } from "react-stately";
import { useOverlayTrigger, Key } from "react-aria";
import ListBoxPopup from "./ListBoxPopup";
import FieldFrame from "../FieldFrame";
import { IconAltArrowDown } from "icons";
import { Input } from "react-aria-components";
import { DefaultFieldProps } from "st/types/elementTypes";
import { cn } from "st/utils/utils";

export type ComboOption = {
  id: Key;
  label: string;
  isDisabled?: boolean;
  [key: string]: unknown;
};

interface IMultiProps extends DefaultFieldProps {
  items?: ComboOption[];
  value?: ComboOption[];
  onChange: (value: ComboOption[]) => void;
  placeholder?: string;
  canSearch?: boolean;
  isLoading?: boolean;
  isError?: boolean;
  portal?: boolean;
}

export default function MultiCombobox({
  items = [],
  value = [],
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
  hasClear = true,
  hasStar,
  portal,
}: IMultiProps) {
  const [search, setSearch] = React.useState("");
  const triggerRef = useRef<HTMLDivElement>(null);

  const ComboState = useOverlayTriggerState({
    onOpenChange: (isOpen) => {
      if (!isOpen) setTimeout(() => setSearch(""), 150);
    },
  });

  const { overlayProps } = useOverlayTrigger(
    { type: "listbox" },
    ComboState,
    triggerRef,
  );

  const filtered = items.filter((i) =>
    i.label.toLowerCase().includes(search.toLowerCase()),
  );

  const selectedKeys = new Set(value?.map((v) => String(v.id)));
  const disabled = state === "disabled" || isDisabled;

  const toggleItem = (item: ComboOption) => {
    const exists = value?.some((v) => String(v.id) === String(item.id));

    const next = exists
      ? value.filter((v) => String(v.id) !== String(item.id))
      : value
        ? [...value, item]
        : [item];

    onChange(next);
  };

  const labelText = value?.map((v) => v.label).join(", ") ?? "";

  return (
    <div className={cn("w-full", className)}>
      <FieldFrame
        label={label}
        Right={Right}
        Left={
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
        }
        state={state}
        size={size}
        groupOnClick={() => !disabled && ComboState.toggle()}
        description={description}
        errorMessage={errorMessage}
        ref={triggerRef}
        hasSub={hasSub}
        hasStar={hasStar}
        onLabelClick={(e) => {
          e.preventDefault();
          if (!disabled) ComboState.toggle();
        }}
        clearValue={() => onChange([])}
        hasClear={hasClear && value?.length > 0}
      >
        <div className="gap-2x flex h-full w-full items-center select-none">
          <Input placeholder={placeholder} readOnly value={labelText} />
        </div>
      </FieldFrame>

      <ListBoxPopup
        {...overlayProps}
        state={ComboState}
        triggerRef={triggerRef}
        items={filtered}
        onSelect={toggleItem}
        search={search}
        setSearch={setSearch}
        isLoading={isLoading}
        isError={isError}
        isEmpty={filtered.length === 0}
        canSearch={canSearch}
        selectedKey={selectedKeys}
        portal={portal}
      />
    </div>
  );
}
