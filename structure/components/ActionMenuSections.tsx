"use client";
import { Dialog, DialogTrigger, Popover } from "react-aria-components";
import {
  createRef,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
  type RefObject,
} from "react";
import TextInput from "st/components/Form/TextInput";
import Button from "st/components/Button";
import { IconClose } from "icons";
import { cn } from "st/utils/utils";
import type { ActionMenuProps, ActionMenuSection } from "./ActionMenu";
const desktopQuery = "(min-width: 640px)";
const subscribeDesktop = (notify: () => void) => {
  const query = window.matchMedia(desktopQuery);
  query.addEventListener("change", notify);
  return () => query.removeEventListener("change", notify);
};
const getDesktop = () => window.matchMedia(desktopQuery).matches;
const getServerDesktop = () => false;
export default function ActionMenuSections({
  trigger,
  sections,
  renderSearchResults,
  ariaLabel,
  placement = "bottom start",
  offset = 8,
  triggerProps,
  className,
}: ActionMenuProps & { sections: ActionMenuSection[] }) {
  const [query, setQuery] = useState("");
  const searching = Boolean(renderSearchResults && query.trim());
  const [open, setOpen] = useState(false);
  const [section, setSection] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const submenuRef = useRef<HTMLDivElement>(null);
  const triggerContainer = useRef<HTMLSpanElement>(null);
  const onOpenChange = triggerProps?.onOpenChange;
  const changeOpen = useCallback(
    (next: boolean) => {
      setOpen(next);
      setQuery("");
      setSection(null);
      onOpenChange?.(next);
    },
    [onOpenChange],
  );
  const isOpen = triggerProps?.isOpen ?? open;
  useEffect(() => {
    if (!isOpen) return;
    const ownerDocument = menuRef.current?.ownerDocument ?? document;
    const isInside = (event: PointerEvent) => {
      const path = event.composedPath();
      return [
        menuRef.current,
        submenuRef.current,
        triggerContainer.current,
      ].some((node) => node && path.includes(node));
    };
    let outsidePointer: number | null = null;
    const onDown = (event: PointerEvent) => {
      outsidePointer = !isInside(event) ? event.pointerId : null;
    };
    const onUp = (event: PointerEvent) => {
      if (outsidePointer === event.pointerId && !isInside(event))
        changeOpen(false);
      outsidePointer = null;
    };
    const onCancel = () => {
      outsidePointer = null;
    };
    ownerDocument.addEventListener("pointerdown", onDown, true);
    ownerDocument.addEventListener("pointerup", onUp, true);
    ownerDocument.addEventListener("pointercancel", onCancel, true);
    return () => {
      ownerDocument.removeEventListener("pointerdown", onDown, true);
      ownerDocument.removeEventListener("pointerup", onUp, true);
      ownerDocument.removeEventListener("pointercancel", onCancel, true);
    };
  }, [isOpen, changeOpen]);
  const desktop = useSyncExternalStore(
    subscribeDesktop,
    getDesktop,
    getServerDesktop,
  );
  const contentId = useId();
  const content = useRef<HTMLElement>(null);
  const triggers = useRef<
    Partial<Record<string, RefObject<HTMLButtonElement | null>>>
  >({});
  return (
    <DialogTrigger {...triggerProps} isOpen={isOpen} onOpenChange={changeOpen}>
      <span ref={triggerContainer} className="inline-flex">
        {trigger}
      </span>
      <Popover
        ref={menuRef}
        shouldCloseOnInteractOutside={(element) =>
          !submenuRef.current?.contains(element)
        }
        placement={placement}
        containerPadding={12}
        shouldFlip
        offset={offset}
        className={cn(
          className,
          `border-border-subtle bg-surface-defaultWhite text-font-default z-50 box-border flex max-h-[min(512px,var(--available-height),calc(100dvh-24px))] min-w-0 flex-col overflow-hidden rounded-lg border p-3 shadow-md ${searching || (section && !desktop) ? "w-[min(360px,calc(100vw-24px))]" : "w-fit max-w-[calc(100vw-24px)]"}`,
        )}
      >
        <Dialog
          aria-label={ariaLabel}
          className="flex max-h-[480px] min-h-0 min-w-0 flex-col overflow-hidden outline-none"
          dir="rtl"
        >
          {({ close }) => (
            <>
              <div className="mb-3 flex shrink-0 items-center justify-between gap-2">
                <h2 className="body-base font-bold">{ariaLabel}</h2>
                <Button
                  color="ghost"
                  variant="default"
                  size="sm"
                  onPress={close}
                  aria-label="بستن"
                  className="focus-ring flex size-8 shrink-0 items-center justify-center rounded-md"
                  icon={<IconClose width={20} height={20} />}
                  iconOnly
                />
              </div>
              {renderSearchResults && (
                <div className="mb-2 shrink-0">
                  <TextInput
                    type="search"
                    size="sm"
                    hasSub={false}
                    aria-label={`جست‌وجو در ${ariaLabel}`}
                    placeholder="جست‌وجو…"
                    value={query}
                    onChange={(value) => {
                      setSection(null);
                      setQuery(value ?? "");
                    }}
                  />
                </div>
              )}
              {searching && (
                <div
                  key={query}
                  className="min-h-0 overflow-y-auto overscroll-contain break-words"
                >
                  {renderSearchResults?.(query.trim())}
                </div>
              )}
              <div
                className={searching ? "hidden" : "flex min-h-0 min-w-0 gap-3"}
              >
                <nav
                  aria-label={ariaLabel}
                  className={`${section && !desktop ? "hidden" : "flex"} min-h-0 w-full shrink-0 flex-col gap-1 overflow-y-auto`}
                >
                  {sections.map(({ id, label, isDisabled }) => (
                    <Button
                      color="ghost"
                      variant="default"
                      size="sm"
                      key={id}
                      isDisabled={isDisabled}
                      ref={
                        (triggers.current[id] ??=
                          createRef<HTMLButtonElement>())
                      }
                      aria-expanded={section === id}
                      aria-controls={contentId}
                      onPointerMove={(event) => {
                        if (
                          desktop &&
                          event.pointerType === "mouse" &&
                          !isDisabled
                        )
                          setSection(id);
                      }}
                      onPress={() => {
                        setSection(id);
                        requestAnimationFrame(() => content.current?.focus());
                      }}
                      className={`focus-ring flex h-auto min-h-11 w-full min-w-0 items-center justify-center rounded-lg px-1 py-2 text-center text-sm whitespace-normal ${section === id ? "bg-surface-brandSubtle text-font-brand" : "hover:bg-surface-subtle"}`}
                    >
                      {label}
                    </Button>
                  ))}
                </nav>
                {section &&
                  (desktop ? (
                    <Popover
                      ref={submenuRef}
                      shouldCloseOnInteractOutside={(element) => {
                        if (menuRef.current?.contains(element)) return false;
                        changeOpen(false);
                        return true;
                      }}
                      isOpen
                      isNonModal
                      triggerRef={triggers.current[section]}
                      placement="left top"
                      shouldFlip
                      offset={4}
                      containerPadding={12}
                      onOpenChange={(open) => {
                        if (!open) setSection(null);
                      }}
                      className="border-border-subtle bg-surface-defaultWhite text-font-default z-50 box-border flex max-h-[min(480px,var(--available-height),calc(100dvh-24px))] w-[min(360px,calc(100vw-24px))] flex-col overflow-hidden rounded-lg border p-3 shadow-md"
                    >
                      <Dialog
                        aria-label={
                          sections.find(({ id }) => id === section)?.label
                        }
                        dir="rtl"
                        className="flex min-h-0 flex-col outline-none"
                      >
                        <section
                          key={section}
                          id={contentId}
                          ref={content}
                          tabIndex={-1}
                          aria-label={
                            sections.find(({ id }) => id === section)?.label
                          }
                          className="flex min-h-0 min-w-0 flex-1 flex-col outline-none"
                        >
                          <div className="mb-3 flex shrink-0 items-center gap-2">
                            <Button
                              color="ghost"
                              variant="default"
                              size="sm"
                              className="focus-ring rounded px-2 py-2 text-sm sm:hidden"
                              onPress={() => {
                                const previous = section;
                                setSection(null);
                                requestAnimationFrame(() =>
                                  triggers.current[previous]?.current?.focus(),
                                );
                              }}
                            >
                              بازگشت ›
                            </Button>
                            <h3 className="body-base font-bold">
                              {sections.find(({ id }) => id === section)?.label}
                            </h3>
                          </div>
                          <div className="min-h-0 overflow-x-hidden overflow-y-auto overscroll-contain break-words">
                            {sections.find(({ id }) => id === section)?.content}
                          </div>
                        </section>
                      </Dialog>
                    </Popover>
                  ) : (
                    <section
                      key={section}
                      id={contentId}
                      ref={content}
                      tabIndex={-1}
                      aria-label={
                        sections.find(({ id }) => id === section)?.label
                      }
                      className="flex min-h-0 min-w-0 flex-1 flex-col outline-none"
                    >
                      <div className="mb-3 flex shrink-0 items-center gap-2">
                        <Button
                          color="ghost"
                          variant="default"
                          size="sm"
                          className="focus-ring rounded px-2 py-2 text-sm sm:hidden"
                          onPress={() => {
                            const previous = section;
                            setSection(null);
                            requestAnimationFrame(() =>
                              triggers.current[previous]?.current?.focus(),
                            );
                          }}
                        >
                          بازگشت ›
                        </Button>
                        <h3 className="body-base font-bold">
                          {sections.find(({ id }) => id === section)?.label}
                        </h3>
                      </div>
                      <div className="min-h-0 overflow-x-hidden overflow-y-auto overscroll-contain break-words">
                        {sections.find(({ id }) => id === section)?.content}
                      </div>
                    </section>
                  ))}
              </div>
            </>
          )}
        </Dialog>
      </Popover>
    </DialogTrigger>
  );
}
