import React, {
  useRef,
  useLayoutEffect,
  useState,
  useMemo,
  Fragment,
} from "react";
import { Overlay, useOverlay, useOverlayPosition } from "react-aria";
import { Item, useListState } from "react-stately";
import { useListBox } from "react-aria";
import { ComboEmptyAction, ComboOption } from "./Combobox";
import Option from "./Option";
import Spinner from "st/components/Spinner";
import { cn } from "st/utils/utils";
import { LoadMoreTrigger } from "st/components/Table";
import { ColorSwatch } from "../ColorPicker/model1/ColorSwatch";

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
  colorOnly,
  onPreview,
}: {
  emptyAction?: ComboEmptyAction;
  [key: string]: any;
}) {
  const ref = useRef(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const listState = useListState({
    items,
    selectionMode: "single",
    disallowEmptySelection: true,
    selectedKeys:
      selectedKey != null && selectedKey !== "" ? [String(selectedKey)] : [],
    onSelectionChange: (keys) => {
      if (keys === "all") return;

      const key = [...keys][0];
      if (key == null) return;

      const selected = items.find((item) => String(item.id) === String(key));
      if (selected) onSelect(selected);
    },
    children: (item: ComboOption) => (
      <Item key={String(item.id)} textValue={item.label}>
        {colorOnly && typeof item.color === "string" ? (
          <ColorSwatch
            color={item.color}
            className="h-32x rounded-8r w-full! border"
          />
        ) : (
          item.label
        )}
      </Item>
    ),
  });
  const manager = listState.selectionManager;
  const listBoxRef = useRef<HTMLUListElement | null>(null);

  const { listBoxProps } = useListBox(
    {
      autoFocus: false,
      shouldFocusWrap: true,
      shouldFocusOnHover: false,
      shouldSelectOnPressUp: true,
      "aria-label": "لیست ایتم های کمبوباکس",
    },
    listState,
    listBoxRef,
  );

  const [width, setWidth] = useState();
  const [forceUpdate, setForceUpdate] = useState(0);
  const didRestoreSelectionRef = React.useRef(false);

  React.useEffect(() => {
    if (!state.isOpen) {
      didRestoreSelectionRef.current = false;
      return;
    }

    const key =
      selectedKey != null && selectedKey !== "" ? String(selectedKey) : null;

    if (key) {
      manager.setSelectedKeys(new Set([key]));
    } else {
      manager.setSelectedKeys(new Set());
    }

    // Restore focus/scroll only once per open so navigation/selection stay usable
    if (didRestoreSelectionRef.current || !key) return;
    didRestoreSelectionRef.current = true;
    manager.setFocusedKey(key);
  }, [state.isOpen, selectedKey, manager]);

  useLayoutEffect(() => {
    if (!triggerRef.current) return;

    const update = () => {
      setWidth(triggerRef.current.offsetWidth);
    };

    update();

    const obs = new ResizeObserver(update);
    obs.observe(triggerRef.current);

    return () => obs.disconnect();
  }, [triggerRef]);

  React.useEffect(() => {
    if (state.isOpen) {
      // Force position recalculation after a small delay to ensure correct positioning in modals
      const timer = setTimeout(() => {
        setForceUpdate((prev) => prev + 1);
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [state.isOpen]);

  const { overlayProps } = useOverlay(
    {
      isOpen: state.isOpen,
      onClose: state.close,
      isDismissable: true,
      shouldCloseOnBlur: false,
    },
    ref,
  );

  const { overlayProps: positionProps, updatePosition } = useOverlayPosition({
    targetRef: triggerRef,
    overlayRef: ref,
    isOpen: state.isOpen,
    placement: "bottom start",
    offset: 15,
    // null disables react-aria's close-on-scroll; we reposition instead
    onClose: null,
  });

  React.useEffect(() => {
    if (!state.isOpen) return;

    const onScroll = (event: Event) => {
      const target = event.target;
      // Keep list internal scroll from triggering reposition
      if (
        target instanceof Node &&
        ref.current &&
        ref.current.contains(target)
      ) {
        return;
      }
      updatePosition();
    };

    window.addEventListener("scroll", onScroll, true);
    return () => window.removeEventListener("scroll", onScroll, true);
  }, [state.isOpen, updatePosition]);

  React.useEffect(() => {
    if (!state.isOpen) return;
    let frame = 0;
    const onScroll = (event: Event) => {
      const target = event.target;
      // اسکرول داخل خود لیست، پاپ‌آپ را جابه‌جا نکند
      if (target instanceof Node && ref.current?.contains(target)) return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => updatePosition());
    };
    window.addEventListener("scroll", onScroll, true);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll, true);
    };
  }, [state.isOpen, updatePosition]);

  const handleListKeyDown = (e) => {
    listBoxProps.onKeyDown?.(e);

    if (e.defaultPrevented) return;

    const isTypingKey =
      e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey;

    if (isTypingKey) {
      e.preventDefault();
      inputRef.current?.focus();
      setSearch(search + e.key);
    }
    if (e.key === "Backspace") {
      e.preventDefault();

      inputRef.current?.focus();

      setSearch(search.slice(0, -1));
    }
  };

  const collections = useMemo(
    () => Array.from(listState.collection),
    [listState.collection],
  );

  const didScrollToSelectedRef = React.useRef(false);

  useLayoutEffect(() => {
    if (!state.isOpen) {
      didScrollToSelectedRef.current = false;
      return;
    }
    if (didScrollToSelectedRef.current) return;
    if (selectedKey == null || selectedKey === "") return;
    if (collections.length === 0) return;

    const selectedEl = listBoxRef.current?.querySelector(
      '[aria-selected="true"]',
    );
    if (!(selectedEl instanceof HTMLElement)) return;

    selectedEl.scrollIntoView({ block: "nearest" });
    didScrollToSelectedRef.current = true;
  }, [state.isOpen, selectedKey, forceUpdate, collections]);

  const isReady = positionProps.style.position !== "fixed";

  // Focus after open + position remount (`key={forceUpdate}`), or the caret
  // stays on the trigger and the remount drops an earlier focus.
  React.useEffect(() => {
    if (!state.isOpen || !canSearch || !isReady) return;

    const timer = window.setTimeout(() => {
      inputRef.current?.focus({ preventScroll: true });
    }, 0);
    return () => window.clearTimeout(timer);
  }, [state.isOpen, canSearch, isReady, forceUpdate]);

  const isFirstLoading = isEmpty && isLoading;
  const isFirstError = isEmpty && isError;

  const Container = portal ? Overlay : Fragment;

  // Only a real keyboard navigation event can enable focused-option Preview.
  // Opening the popup and restoring selectedKeys must never preview a font.
  const keyboardPreviewEnabledRef = React.useRef(false);
  const hoveredKeyRef = React.useRef<string | null>(null);
  const previewRef = React.useRef(onPreview);
  const itemsRef = React.useRef(items);

  React.useEffect(() => {
    previewRef.current = onPreview;
    itemsRef.current = items;
  }, [onPreview, items]);

  React.useEffect(() => {
    if (!state.isOpen) {
      keyboardPreviewEnabledRef.current = false;
      hoveredKeyRef.current = null;
    }
  }, [state.isOpen]);

  React.useEffect(() => {
    if (!state.isOpen || !keyboardPreviewEnabledRef.current) return;

    const key = manager.focusedKey;
    if (key == null) return;

    const option = itemsRef.current.find(
      (item) => String(item.id) === String(key),
    );
    if (option && !option.isDisabled) {
      previewRef.current?.(option);
    }
  }, [manager.focusedKey, state.isOpen]);

  const handleOptionHover = (option: ComboOption) => {
    if (!state.isOpen || option.isDisabled) return;
    keyboardPreviewEnabledRef.current = false;

    const key = String(option.id);
    if (hoveredKeyRef.current === key) return;
    hoveredKeyRef.current = key;
    onPreview?.(option);
  };

  const clearPreview = () => {
    keyboardPreviewEnabledRef.current = false;
    hoveredKeyRef.current = null;
    onPreview?.(null);
  };

  return (
    <Container>
      <div
        key={forceUpdate}
        {...overlayProps}
        {...positionProps}
        ref={ref}
        {...(portal ? { "data-react-aria-top-layer": true } : null)}
        style={{ ...positionProps.style, minWidth: width }}
        onWheel={(e) => e.stopPropagation()}
        onKeyDownCapture={(event) => {
          if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            keyboardPreviewEnabledRef.current = true;
            hoveredKeyRef.current = null;
          }
        }}
        className={`
        fancy-scrollbar scroll-stable rounded-8r bg-surface-defaultWhite p-8x hover:border-border-subtle z-[9999] max-h-56! origin-top overflow-y-auto border
    border-transparent shadow transition-opacity duration-150 ease-out hover:border
    ${state.isOpen && isReady ? "opacity-100" : " pointer-events-none opacity-0"}
          `}
      >
        {canSearch && (
          <div className="p-8x border-border-subtle body-base border-b">
            <input
              ref={inputRef}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="جستجو..."
              className="w-full outline-none"
              onKeyDown={(e) => {
                if (e.key === "ArrowDown") {
                  e.preventDefault();
                  const firstKey = listState.collection.getFirstKey();
                  if (firstKey != null) {
                    manager.setFocusedKey(firstKey);
                    listBoxRef.current?.focus();
                  }
                }
                if (e.key === "ArrowUp") {
                  e.preventDefault();
                  const lastKey = listState.collection.getLastKey();
                  if (lastKey != null) {
                    manager.setFocusedKey(lastKey);
                    listBoxRef.current?.focus();
                  }
                }
              }}
            />
          </div>
        )}
        {!isFirstLoading && !isFirstError && !isEmpty && (
          <>
            <ul
              {...listBoxProps}
              onKeyDown={handleListKeyDown}
              ref={listBoxRef}
              onWheel={(e) => e.stopPropagation()}
              className={cn(
                "overflow-x-hidden outline-none",
                listBoxProps.className,
              )}
              onMouseLeave={clearPreview}
            >
              {collections.map((item) => {
                const option = items.find(
                  (candidate) => String(candidate.id) === String(item.key),
                );

                return (
                  <Option
                    key={item.key}
                    item={item}
                    state={listState}
                    onHover={() => {
                      if (option && !option.isDisabled) {
                        handleOptionHover(option);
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
              <div className="text-font-error body-base flex h-8 items-center justify-center">
                خطایی رخ داده است
              </div>
            )}
            {hasPagination && needFetchMore && (
              <LoadMoreTrigger
                onVisible={() => !isLoading && !isError && onScrollFetch()}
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
        {isEmpty && !isLoading && !isError && !emptyAction && (
          <div className="text-font-neutral body-base flex h-20 items-center justify-center">
            داده‌ای یافت نشد
          </div>
        )}
        {isEmpty && !isLoading && !isError && emptyAction && (
          <div className="gap-16x p-8x flex flex-col">
            <div className="gap-4x flex flex-col">
              <span className="heading-6 text-font-default">
                {typeof emptyAction.title === "function"
                  ? emptyAction.title(search)
                  : (emptyAction.title ?? "داده‌ای یافت نشد")}
              </span>
              {emptyAction.description && (
                <p className="body-base text-font-neutral">
                  {typeof emptyAction.description === "function"
                    ? emptyAction.description(search)
                    : emptyAction.description}
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </Container>
  );
}
