
"use client";

import React, {
  Fragment,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  Overlay,
  useOverlay,
  useOverlayPosition,
  useListBox,
  type Key,
} from "react-aria";

import { Item, useListState } from "react-stately";

import type {
  ComboEmptyAction,
  ComboOption,
} from "./Combobox";

import Option from "./Option";
import Spinner from "st/components/Spinner";
import Button from "st/components/Button";
import { cn } from "st/utils/utils";
import { LoadMoreTrigger } from "st/components/Table";
import { ColorSwatch } from "../ColorPicker/model1/ColorSwatch";

type PopupProps = {
  state: {
    isOpen: boolean;
    close: () => void;
  };
  triggerRef: React.RefObject<HTMLDivElement | null>;
  items: ComboOption[];
  onSelect: (item: ComboOption) => void;
  search: string;
  setSearch: (search: string) => void;
  isLoading?: boolean;
  isError?: boolean;
  isEmpty?: boolean;
  canSearch?: boolean;
  selectedKey?: Key;
  hasPagination?: boolean;
  onScrollFetch?: VoidFunction;
  needFetchMore?: boolean;
  portal?: boolean;
  emptyAction?: ComboEmptyAction;
  onEmptyAction?: VoidFunction;
  onPreview?: (item: ComboOption | null) => void;
  colorOnly?: boolean;
};

export default function ListBoxPopup({
  state,
  triggerRef,
  items,
  onSelect,
  search,
  setSearch,
  isLoading,
  isError,
  isEmpty,
  canSearch,
  selectedKey,
  hasPagination,
  onScrollFetch,
  needFetchMore,
  portal,
  emptyAction,
  onEmptyAction,
  onPreview,
  colorOnly = false,
}: PopupProps) {
  const ref = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listBoxRef = useRef<HTMLUListElement>(null);

  const [width, setWidth] = useState<number>();

  // Preview state is independent of selectedKeys.
  const keyboardPreviewEnabledRef = useRef(false);
  const lastPreviewKeyRef = useRef<string | null>(null);

  // Stable references for the focused-key Effect.
  const previewRef = useRef(onPreview);
  const itemsRef = useRef(items);

  useEffect(() => {
    previewRef.current = onPreview;
    itemsRef.current = items;
  }, [onPreview, items]);

  const listState = useListState<ComboOption>({
    items,
    selectionMode: "single",
    disallowEmptySelection: false,
    selectedKeys:
      selectedKey != null && selectedKey !== ""
        ? [String(selectedKey)]
        : [],
    onSelectionChange: (keys) => {
      if (keys === "all") return;

      const key = [...keys][0];

      if (key == null) return;

      const selected = items.find(
        (item) => String(item.id) === String(key)
      );

      if (selected && !selected.isDisabled) {
        onSelect(selected);
      }
    },
    children: (item: ComboOption) => (
      <Item
        key={String(item.id)}
        textValue={item.label}
      >
        {colorOnly && item.color ? (
          <ColorSwatch
            color={item.color as string}
            className="h-32x rounded-8r border w-full!"
          />
        ) : (
          <span>{item.label}</span>
        )}
      </Item>
    ),
  });

  const manager = listState.selectionManager;

  const { listBoxProps } = useListBox(
    {
      autoFocus: false,
      shouldFocusWrap: true,
      shouldFocusOnHover: false,
      shouldSelectOnPressUp: true,
      "aria-label": "لیست آیتم‌های کمبوباکس",
    },
    listState,
    listBoxRef
  );

  // Reset interaction flags when the popup closes.
  useEffect(() => {
    if (!state.isOpen) {
      keyboardPreviewEnabledRef.current = false;
      lastPreviewKeyRef.current = null;
    }
  }, [state.isOpen]);

  // Preview from keyboard navigation only.
  useEffect(() => {
    if (!state.isOpen) return;
    if (!keyboardPreviewEnabledRef.current) return;

    const key = manager.focusedKey;

    if (key == null) return;

    const keyString = String(key);

    if (lastPreviewKeyRef.current === keyString) {
      return;
    }

    const option = itemsRef.current.find(
      (item) => String(item.id) === keyString
    );

    if (!option || option.isDisabled) return;

    lastPreviewKeyRef.current = keyString;
    previewRef.current?.(option);
  }, [manager.focusedKey, state.isOpen]);

  // Preview from actual pointer movement over an option.
  const handleHoverPreview = (option: ComboOption) => {
    if (!state.isOpen || option.isDisabled) return;

    keyboardPreviewEnabledRef.current = false;

    const key = String(option.id);

    if (lastPreviewKeyRef.current === key) {
      return;
    }

    lastPreviewKeyRef.current = key;
    onPreview?.(option);
  };

  const clearPreview = () => {
    keyboardPreviewEnabledRef.current = false;
    lastPreviewKeyRef.current = null;
    onPreview?.(null);
  };

  // Keep popup width aligned with the trigger.
  useLayoutEffect(() => {
    const trigger = triggerRef.current;
    if (!trigger) return;

    const update = () => {
      setWidth(trigger.offsetWidth);
    };

    update();

    const observer = new ResizeObserver(update);
    observer.observe(trigger);

    return () => observer.disconnect();
  }, [triggerRef]);

  const { overlayProps } = useOverlay(
    {
      isOpen: state.isOpen,
      onClose: state.close,
      isDismissable: true,
      shouldCloseOnBlur: false,
    },
    ref
  );

  const {
    overlayProps: positionProps,
    updatePosition,
  } = useOverlayPosition({
    targetRef: triggerRef,
    overlayRef: ref,
    isOpen: state.isOpen,
    placement: "bottom start",
    offset: 15,
    onClose: null,
  });

  // Recalculate popup position after opening.
  useEffect(() => {
    if (!state.isOpen) return;

    const frame = requestAnimationFrame(() => {
      updatePosition();
    });

    return () => cancelAnimationFrame(frame);
  }, [state.isOpen, updatePosition]);

  // Reposition on external scroll, not list scrolling.
  useEffect(() => {
    if (!state.isOpen) return;

    let frame = 0;

    const handleScroll = (event: Event) => {
      const target = event.target;

      if (
        target instanceof Node &&
        ref.current?.contains(target)
      ) {
        return;
      }

      cancelAnimationFrame(frame);

      frame = requestAnimationFrame(() => {
        updatePosition();
      });
    };

    window.addEventListener("scroll", handleScroll, true);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener(
        "scroll",
        handleScroll,
        true
      );
    };
  }, [state.isOpen, updatePosition]);

  const handleListKeyDown = (
    event: React.KeyboardEvent<HTMLUListElement>
  ) => {
    listBoxProps.onKeyDown?.(event);

    if (event.defaultPrevented) return;

    const isTypingKey =
      event.key.length === 1 &&
      !event.ctrlKey &&
      !event.metaKey &&
      !event.altKey;

    if (isTypingKey) {
      event.preventDefault();

      inputRef.current?.focus();
      setSearch(search + event.key);
    }

    if (event.key === "Backspace") {
      event.preventDefault();

      inputRef.current?.focus();
      setSearch(search.slice(0, -1));
    }
  };

  const handleSearchKeyDown = (
    event: React.KeyboardEvent<HTMLInputElement>
  ) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();

      const firstKey = listState.collection.getFirstKey();

      if (firstKey != null) {
        manager.setFocusedKey(firstKey);
        listBoxRef.current?.focus();
      }
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();

      const lastKey = listState.collection.getLastKey();

      if (lastKey != null) {
        manager.setFocusedKey(lastKey);
        listBoxRef.current?.focus();
      }
    }
  };

  const collections = useMemo(
    () => Array.from(listState.collection),
    [listState.collection]
  );

  const isReady =
    positionProps.style.position !== "fixed";

  const isFirstLoading = isEmpty && isLoading;
  const isFirstError = isEmpty && isError;

  const Container = portal ? Overlay : Fragment;

  return (
    <Container>
      <div
        {...overlayProps}
        {...positionProps}
        ref={ref}
        {...(portal
          ? { "data-react-aria-top-layer": true }
          : {})}
        style={{
          ...positionProps.style,
          minWidth: width,
        }}
        onWheel={(event) => event.stopPropagation()}
        onKeyDownCapture={(event) => {
          if (
            event.key === "ArrowDown" ||
            event.key === "ArrowUp"
          ) {
            // The user navigated intentionally.
            keyboardPreviewEnabledRef.current = true;

            // Allow the newly focused option to preview.
            lastPreviewKeyRef.current = null;
          }
        }}
        className={cn(
          "fancy-scrollbar scroll-stable rounded-8r",
          "bg-surface-defaultWhite p-8x",
          "hover:border-border-subtle z-[9999]",
          "max-h-56! origin-top overflow-y-auto border",
          "border-transparent shadow",
          "transition-opacity duration-150 ease-out",
          "hover:border",
          state.isOpen && isReady
            ? "opacity-100"
            : "pointer-events-none opacity-0"
        )}
      >
        {canSearch && (
          <div className="p-8x border-border-subtle body-base border-b">
            <input
              ref={inputRef}
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
              placeholder="جستجو..."
              className="outline-none"
              onKeyDown={handleSearchKeyDown}
            />
          </div>
        )}

        {!isFirstLoading && !isFirstError && !isEmpty && (
          <>
            <ul
              {...listBoxProps}
              onKeyDown={handleListKeyDown}
              ref={listBoxRef}
              onWheel={(event) =>
                event.stopPropagation()
              }
              onPointerLeave={clearPreview}
              className={cn(
                "overflow-x-hidden outline-none",
                listBoxProps.className
              )}
            >
              {collections.map((collectionItem) => {
                const option = items.find(
                  (item) =>
                    String(item.id) ===
                    String(collectionItem.key)
                );

                return (
                  <Option
                    key={collectionItem.key}
                    item={collectionItem}
                    state={listState}
                    onHover={() => {
                      if (option && !option.isDisabled) {
                        handleHoverPreview(option);
                      }
                    }}
                  />
                );
              })}
            </ul>

            {isLoading && (
              <div className="flex h-8 items-center justify-center">
                <Spinner size={32} />
              </div>
            )}

            {isError && (
              <div className="text-font-erroDark body-base flex h-8 items-center justify-center">
                خطایی رخ داده است
              </div>
            )}

            {hasPagination &&
              needFetchMore &&
              onScrollFetch && (
                <LoadMoreTrigger
                  onVisible={() => {
                    if (!isLoading && !isError) {
                      onScrollFetch();
                    }
                  }}
                />
              )}
          </>
        )}

        {isFirstLoading && (
          <div className="flex h-20 items-center justify-center">
            <Spinner size={32} />
          </div>
        )}

        {isFirstError && (
          <div className="text-font-erroDark body-base flex h-20 items-center justify-center">
            خطایی رخ داده است
          </div>
        )}

        {isEmpty &&
          !isLoading &&
          !isError &&
          !emptyAction && (
            <div className="text-font-neutral body-base flex h-20 items-center justify-center">
              داده‌ای یافت نشد
            </div>
          )}

        {isEmpty &&
          !isLoading &&
          !isError &&
          emptyAction && (
            <div className="gap-16x p-8x flex flex-col">
              <div className="gap-4x flex flex-col">
                <span className="heading-6 text-font-default">
                  {typeof emptyAction.title === "function"
                    ? emptyAction.title(search)
                    : emptyAction.title ??
                      "داده‌ای یافت نشد"}
                </span>

                {emptyAction.description && (
                  <p className="body-base text-font-neutral">
                    {typeof emptyAction.description ===
                    "function"
                      ? emptyAction.description(search)
                      : emptyAction.description}
                  </p>
                )}
              </div>

              <Button
                className="w-full"
                iconLeft={emptyAction.icon}
                onPress={onEmptyAction}
              >
                {typeof emptyAction.actionLabel ===
                "function"
                  ? emptyAction.actionLabel(search)
                  : emptyAction.actionLabel}
              </Button>
            </div>
          )}
      </div>
    </Container>
  );
}
