import React, { useCallback, useLayoutEffect, useRef, useState } from "react";
import TextInput, { ITextInputProps } from "../../TextInput";
// import { IconIcClose, IconIcMagnifer } from "icons";
import { cn, getNestedValue } from "st/utils/utils";
import { useOverlayTriggerState } from "react-stately";
import { ListBox, ListBoxItem, Popover } from "react-aria-components";
import { useApiQuery } from "st/hooks/useApi";
import { useClickOutside } from "st/hooks/useClickOutside";
interface SearchSelectProps extends Omit<
  ITextInputProps,
  "onChange" | "value"
> {
  url: string;
  dataKey: string;
  labelField: string;
  searchParams: string;
  onSelect: (data: any) => void;
  className?: string;
  searchPlaceHolder?: string;
}

const SearchSelect: React.FC<SearchSelectProps> = ({
  url,
  dataKey,
  labelField,
  searchParams,
  onSelect,
  className,
  searchPlaceHolder,
  ...rest
}) => {
  const [innerSearch, setInnerSearch] = useState<string>();
  const [value, setValue] = useState(null);
  const state = useOverlayTriggerState({});
  const triggerRef = useRef<HTMLDivElement>(null);
  const popoverRef = useRef(null);
  const [triggerWidth, setTriggerWidth] = useState<number>();
  const openTimerRef = useRef<NodeJS.Timeout | null>(null);

  useLayoutEffect(() => {
    if (!triggerRef.current) return;

    const ro = new ResizeObserver(() => {
      setTriggerWidth(triggerRef.current!.offsetWidth);
    });

    ro.observe(triggerRef.current);
    setTriggerWidth(triggerRef.current.offsetWidth);

    return () => {
      ro.disconnect();
      if (openTimerRef.current) {
        clearTimeout(openTimerRef.current);
      }
    };
  }, []);

  const {
    data: realData,
    isLoading,
    refetch,
    isRefetching,
    isError,
    isSuccess,
  } = useApiQuery({
    url,
    queryKey: ["search", url],
    queryOptions: {
      enabled: false,
    },
    params: { [searchParams]: innerSearch },
  });

  const data = getNestedValue(realData, dataKey);

  const onSelectChange = useCallback(
    (data: any) => {
      setValue(data);
      setInnerSearch(data?.[labelField]);
      onSelect(data);
      state.close();
    },
    [labelField, onSelect, state],
  );

  const onSearchChange = useCallback(
    (innerValue: string) => {
      if (openTimerRef.current) {
        clearTimeout(openTimerRef.current);
      }
      if (innerValue === "") {
        if (value) {
          onSelectChange(null);
        } else state.close();
        return;
      }
      openTimerRef.current = setTimeout(() => {
        if (!state.isOpen) {
          state.open();
        }
        refetch();
      }, 700);
    },
    [onSelectChange, refetch, state, value],
  );

  const handleChange = (value?: string) => {
    setInnerSearch(value);
    onSearchChange(value);
  };
  useClickOutside({
    ref: popoverRef,
    handler: (event) => {
      if (!state.isOpen) return;

      const trigger = triggerRef.current;
      const input = trigger?.querySelector("input");

      if (event.target && input?.contains(event.target as unknown as Node)) {
        return;
      }
      state.close();
    },
  });

  return (
    <>
      <div ref={triggerRef} className={cn("min-w-[180px] flex-1", className)}>
        <TextInput
          value={innerSearch}
          onChange={handleChange}
          placeholder={searchPlaceHolder}
          // Right={<IconIcMagnifer className="text-font-neutral" />}
          hasSub={false}
          size="sm"
          // Left={
          //   value ? (
          //     <IconIcClose
          //       className="text-error-400 cursor-pointer"
          //       onClick={() => onSelectChange(null)}
          //     />
          //   ) : null
          // }
          aria-label="search-select-input"
          {...rest}
        />
      </div>
      <Popover
        triggerRef={triggerRef}
        isOpen={state.isOpen}
        onOpenChange={state.setOpen}
        placement="bottom start"
        offset={1}
        style={{ width: triggerWidth }}
        className={cn(
          "bg-bgLight shadow-sm outline-none",
          "entering:animate-in entering:fade-in entering:slide-in-from-top-2",
          "exiting:animate-out exiting:fade-out exiting:slide-out-to-top-2",
        )}
        aria-label="search-select"
        isNonModal
        ref={popoverRef}
      >
        <ListBox
          selectedKeys={value ? [value.id] : []}
          selectionMode="single"
          onSelectionChange={(keys) => {
            const key = [...keys][0];
            const selectedData = data.find((it) => it.id === key);
            onSelectChange(selectedData);
          }}
          className="border-surface-brandMuted rounded-b-4 max-h-56 overflow-y-auto border"
        >
          {!isLoading &&
            !isError &&
            data?.map((item) => (
              <ListBoxItem
                key={item.id}
                id={item.id}
                isDisabled={item.isDisabled}
                dir="rtl"
                className={({ isSelected }) =>
                  cn(
                    "body-base flex h-11 cursor-pointer items-center justify-center border border-transparent transition-all ease-in-out",
                    "border-b-border-light hover:bg-surface-brandMuted",
                    isSelected ? "bg-primary-500 text-white!" : "",
                  )
                }
              >
                {item?.[labelField]}
              </ListBoxItem>
            ))}

          {isError && (
            <ListBoxItem
              isDisabled
              className="font-errorDarkerror-500 flex h-20 items-center justify-center body-base"
            >
              خطایی رخ داده است
            </ListBoxItem>
          )}
          {isRefetching && (
            <ListBoxItem
              isDisabled
              className="flex h-20 items-center justify-center"
              aria-label="search-select-loading"
            >
              {/* <Spinner size={32} /> */}
            </ListBoxItem>
          )}
          {!isError && !isRefetching && isSuccess && data.length === 0 && (
            <ListBoxItem
              className="text-font-neutral body-base flex h-20 items-center justify-center"
              isDisabled
            >
              داده‌ای یافت نشد
            </ListBoxItem>
          )}
        </ListBox>
      </Popover>
    </>
  );
};

export default SearchSelect;
