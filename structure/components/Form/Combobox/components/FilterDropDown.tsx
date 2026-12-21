import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  ListBox,
  ListBoxItem,
  Popover,
  Key,
  Selection,
} from "react-aria-components";
import { useOverlayTriggerState } from "react-stately";
import { cn } from "st/utils/utils";
import { ComboOption } from "../Combobox";
import { IconAltArrowDown, IconClose } from "icons";

interface IFilterDropDownProps {
  items?: ComboOption[];
  className?: string;
  title: string;
  fromTableHeader?: boolean;
  iconLeft?: React.ReactNode;

  // ---- single-select (unchanged) ----
  multiple?: false;
  onChange?: (value: ComboOption) => void;
  value?: ComboOption | Key | null;

  // ---- multi-select (new) ----
  // multiple?: true;
  // onChange?: (value: ComboOption[]) => void;
  // value?: ComboOption[] | Key[] | null;
}

interface IFilterDropDownMultiProps extends Omit<
  IFilterDropDownProps,
  "multiple" | "onChange" | "value"
> {
  multiple: true;
  onChange: (value: ComboOption[]) => void;
  value?: ComboOption[] | Key[] | null;
}

type Props = IFilterDropDownProps | IFilterDropDownMultiProps;

const resolveValue = (
  controlledValue: ComboOption | Key | null | undefined,
  items: ComboOption[],
): ComboOption | null => {
  if (controlledValue == null) return null;
  if (typeof controlledValue === "object" && "id" in controlledValue) {
    return controlledValue;
  }
  return items.find((i) => String(i.id) === String(controlledValue)) ?? null;
};

const resolveMultiValue = (
  controlledValue: ComboOption[] | Key[] | null | undefined,
  items: ComboOption[],
): ComboOption[] => {
  if (!controlledValue || controlledValue.length === 0) return [];
  return controlledValue
    .map((v) =>
      typeof v === "object" && v !== null && "id" in v
        ? (v as ComboOption)
        : (items.find((i) => String(i.id) === String(v)) ?? null),
    )
    .filter((v): v is ComboOption => v != null);
};

const FilterDropDown: React.FC<Props> = ({
  items = [],
  onChange,
  className,
  title,
  fromTableHeader,
  iconLeft,
  value: controlledValue,
  multiple = false,
}) => {
  // single-select state
  const [value, setValue] = useState<ComboOption | null>(() =>
    multiple
      ? null
      : resolveValue(controlledValue as ComboOption | Key | null, items),
  );

  // multi-select state
  const [values, setValues] = useState<ComboOption[]>(() =>
    multiple
      ? resolveMultiValue(
          controlledValue as ComboOption[] | Key[] | null,
          items,
        )
      : [],
  );

  useEffect(() => {
    if (controlledValue === undefined) return;
    if (multiple) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setValues(
        resolveMultiValue(
          controlledValue as ComboOption[] | Key[] | null,
          items,
        ),
      );
    } else {
      setValue(
        resolveValue(controlledValue as ComboOption | Key | null, items),
      );
    }
  }, [controlledValue, items, multiple]);

  const state = useOverlayTriggerState({});
  const triggerRef = useRef<HTMLDivElement>(null);
  const [triggerWidth, setTriggerWidth] = useState<number>();

  useLayoutEffect(() => {
    if (!triggerRef.current) return;

    const ro = new ResizeObserver(() => {
      setTriggerWidth(triggerRef.current!.offsetWidth);
    });

    ro.observe(triggerRef.current);
    setTriggerWidth(triggerRef.current.offsetWidth);

    return () => ro.disconnect();
  }, []);

  // single-select handler (kept exactly as before)
  const handleSelect = (key: Key) => {
    const item = items.find((i) => i.id === key);
    if (!item) {
      setValue(null);
      (onChange as (v: ComboOption) => void)(null as any);
      state.close();
      return;
    }

    setValue(item);
    (onChange as (v: ComboOption) => void)(item);
    state.close();
  };

  // multi-select handler
  const handleSelectionChange = (keys: Selection) => {
    if (keys === "all") {
      setValues(items);
      (onChange as (v: ComboOption[]) => void)(items);
      return;
    }
    const selected = items.filter((i) => (keys as Set<Key>).has(i.id));
    setValues(selected);
    (onChange as (v: ComboOption[]) => void)(selected);
  };

  const clearAll = () => {
    if (multiple) {
      setValues([]);
      (onChange as (v: ComboOption[]) => void)([]);
    } else {
      setValue(null);
      (onChange as (v: ComboOption) => void)(null as any);
    }
  };

  const isActive = multiple
    ? values.length > 0
    : value?.id != null && String(value.id) !== "all";

  const MAX_LABELS_SHOWN = 2; // how many item names to spell out before switching to "title (count)"

  const label = multiple
    ? values.length === 0
      ? title
      : values.length <= MAX_LABELS_SHOWN
        ? values.map((v) => v.label).join("، ")
        : `${title} (${values.length})`
    : (value?.label ?? title);

  const selectedKeys: "all" | Iterable<Key> = multiple
    ? values.map((v) => v.id)
    : value
      ? [value.id]
      : [];

  return (
    <>
      <div
        ref={triggerRef}
        onClick={() => state.toggle()}
        className={cn(
          "gap-8x p-4x rounded-8r flex h-11 w-full cursor-pointer items-center select-none",
          "body-base  border-surface-brandMuted border transition-all duration-200",
          "whitespace-nowrap",
          isActive ? "text-font-brand" : "text-font-default",
          "bg-surface-defaultWhite",
          fromTableHeader
            ? state.isOpen
              ? "bg-primary-soft"
              : " bg-transparent"
            : "",
          fromTableHeader ? "justify-center" : "justify-between",
          className,
        )}
      >
        <span className="gap-2x text-font-neutral flex items-center">
          {label}
          {iconLeft}
        </span>
        <div className="gap-2x flex items-center">
          {isActive && (
            <IconClose
              className="text-font-error cursor-pointer"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                clearAll();
              }}
            />
          )}
          <IconAltArrowDown
            className={cn(
              "animate-in text-font-neutral shrink-0 cursor-pointer duration-300 ease-in-out",
              state.isOpen ? "rotate-180" : "",
            )}
          />
        </div>
      </div>

      <Popover
        triggerRef={triggerRef}
        isOpen={state.isOpen}
        onOpenChange={state.setOpen}
        placement="bottom start"
        offset={8}
        style={{ width: triggerWidth }}
        className={cn(
          "rounded-8r bg-surface-default text-font-neutral overflow-hidden text-start shadow-sm outline-none",
          "entering:animate-in entering:fade-in entering:slide-in-from-top-2",
          "exiting:animate-out exiting:fade-out exiting:slide-out-to-top-2",
        )}
      >
        <ListBox
          selectedKeys={selectedKeys}
          selectionMode={multiple ? "multiple" : "single"}
          onSelectionChange={(keys) => {
            if (multiple) {
              handleSelectionChange(keys);
              // popover stays open so the user can pick more than one
            } else {
              const key = [...keys][0];
              handleSelect(key);
            }
          }}
          className="rounded-8r border-border-subtle p-8x gap-4x hover:border-border-strong! flex max-h-56 flex-col overflow-y-auto border"
        >
          {items.map((item) => (
            <ListBoxItem
              key={item.id}
              id={item.id}
              isDisabled={item.isDisabled}
              dir="rtl"
              className={({ isSelected }) =>
                cn(
                  "p-8x body-base border-border-subtle flex h-11 cursor-pointer items-center justify-start border-b last:border-b-0 ",
                  "border-b-border-light hover:bg-primary-500 hover:rounded-8r hover:text-white",
                  "data-[focus-visible]:bg-primary-500 data-[focus-visible]:rounded-8r data-[focus-visible]:text-white",
                  isSelected
                    ? "bg-surface-brandSubtle text-font-brand rounded-8r border-b-transparent"
                    : "",
                )
              }
            >
              {item.label}
            </ListBoxItem>
          ))}
        </ListBox>
      </Popover>
    </>
  );
};

export default FilterDropDown;
