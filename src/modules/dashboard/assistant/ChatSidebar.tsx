import { useEffect, useState, type ReactNode } from "react";
import ModalHeader from "@/components/modals/ModalHeader";
import { Sheet } from "st/components/Modal";
import { useModalController, type ModalRefType } from "st/hooks/ModalRef";
import { IconAdd, IconClose, IconPin, IconTrashBin } from "icons";
import Button from "st/components/Button";
import TextInput from "st/components/Form/TextInput";
import LoadingSpinner from "st/components/LoadingSpinner";
import { cn } from "st/utils/utils";
import type { ChatListItem } from "./chat";

type Props = {
  mobileRef?: ModalRefType;
  chats: ChatListItem[];
  chatId?: string;
  busy: boolean;
  locked: boolean;
  side: boolean;
  open: (chat?: ChatListItem) => void;
  change: (chat: ChatListItem) => void;
  remove: (id: string) => void;
  onSearch: (search: string) => void;
  hasNextPage: boolean;
  fetchNextPage: () => void;
  isFetchingNextPage: boolean;
  isLoading: boolean;
};
export default function ChatSidebar({
  mobileRef,
  chats,
  chatId,
  busy,
  locked,
  side,
  open,
  change,
  remove,
  onSearch,
  hasNextPage,
  fetchNextPage,
  isFetchingNextPage,
  isLoading,
}: Props) {
  const [search, searchFor] = useState("");
  const [scroller, setScroller] = useState<HTMLDivElement | null>(null);
  const [sentinel, setSentinel] = useState<HTMLDivElement | null>(null);
  useEffect(() => {
    const timer = window.setTimeout(() => onSearch(search.trim()), 700);
    return () => window.clearTimeout(timer);
  }, [onSearch, search]);
  useEffect(() => {
    if (!hasNextPage || isFetchingNextPage || !scroller || !sentinel) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) fetchNextPage();
      },
      { root: scroller, rootMargin: "120px" },
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [
    chats.length,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    scroller,
    sentinel,
  ]);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const groups = ["پین‌شده‌ها", "امروز", "دیروز", "قدیمی‌تر"];

  const content = (
    <>
      <div className="gap-8x flex flex-row-reverse items-center justify-between">
        <Button
          aria-label="گفتگوی جدید"
          variant="outlined"
          icon={<IconAdd />}
          isDisabled={busy}
          onPress={() => open()}
          className="w-fit shrink-0 sm:w-fit"
          iconOnly
        />
        <TextInput
          type="search"
          dir="rtl"
          className="min-w-0"
          placeholder="جستجو در گفتگوها"
          value={search}
          onChange={(value) => searchFor(value ?? "")}
        />
      </div>
      {isLoading ? (
        <div className="py-12x flex justify-center">
          <LoadingSpinner fullPage={false} />
        </div>
      ) : (
        groups.map((label, i) => {
          const rows = chats.filter((c) => {
            const updated = +new Date(c.updatedAt);
            return (
              (c.pinned
                ? 0
                : updated >= +today
                  ? 1
                  : updated >= +today - 86400000
                    ? 2
                    : 3) === i
            );
          });
          if (!rows.length) return null;
          return (
            <div key={label} className="gap-4x flex flex-col">
              <h3 className="body-xs text-font-neutral mb-4x">{label}</h3>
              {rows.map((c) => {
                const pinLabel = c.pinned ? "برداشتن پین" : "پین";
                return (
                  <div key={c.id} className="gap-4x flex min-w-0 items-center">
                    <Button
                      color="ghost"
                      position="start"
                      title={c.title}
                      isDisabled={busy}
                      onPress={() => open(c)}
                      aria-current={c.id === chatId}
                      className={cn(
                        "min-w-0 flex-1 border-0 shadow-none hover:shadow-none [&_div]:min-w-0 [&_div]:overflow-hidden [&_div]:text-ellipsis",
                        c.id === chatId
                          ? "bg-surface-brandSubtle text-font-brand"
                          : "bg-transparent",
                      )}
                    >
                      {c.title}
                    </Button>
                    <Button
                      variant="outlined"
                      color="ghost"
                      size="sm"
                      iconOnly
                      icon={<IconPin width={16} height={16} />}
                      className="size-7 shrink-0 p-0"
                      aria-label={pinLabel}
                      title={pinLabel}
                      isDisabled={busy}
                      planLocked={locked}
                      planFeature="aiModel"
                      onPress={() => change({ ...c, pinned: !c.pinned })}
                    />
                    <Button
                      variant="outlined"
                      color="ghost"
                      size="sm"
                      iconOnly
                      icon={<IconTrashBin width={16} height={16} />}
                      className="size-7 shrink-0 p-0"
                      aria-label="حذف"
                      title="حذف"
                      isDisabled={busy}
                      planLocked={locked}
                      planFeature="aiModel"
                      onPress={() => remove(c.id)}
                    />
                  </div>
                );
              })}
            </div>
          );
        })
      )}
      {hasNextPage ? <div ref={setSentinel} /> : null}
      {isFetchingNextPage ? (
        <div className="py-12x flex justify-center">
          <LoadingSpinner fullPage={false} />
        </div>
      ) : null}
    </>
  );
  if (mobileRef) {
    return (
      <ChatSidebarModal ref={mobileRef} scrollerRef={setScroller}>
        {content}
      </ChatSidebarModal>
    );
  }
  return (
    <aside
      id="assistant-sidebar"
      inert={!side}
      className={cn(
        "flex shrink-0 justify-end overflow-hidden transition-[width] duration-300 ease-in-out motion-reduce:transition-none",
        side ? "w-[280px]" : "w-0",
      )}
    >
      <div
        ref={setScroller}
        className="bg-surface-defaultWhite border-border-default p-16x gap-16x flex w-[280px] shrink-0 flex-col overflow-y-auto border-e"
      >
        {content}
      </div>
    </aside>
  );
}

function ChatSidebarModal({
  ref,
  scrollerRef,
  children,
}: {
  ref: ModalRefType;
  scrollerRef: (node: HTMLDivElement | null) => void;
  children: ReactNode;
}) {
  const { isOpen, setIsOpen } = useModalController({ ref });
  return (
    <Sheet
      SheetName="گفتگوها"
      isOpen={isOpen}
      onOpenChange={setIsOpen}
      isDismissable
      sheetClassName="w-[328px]! max-w-[90vw]!"
      dialogClassName="gap-16x p-16x flex flex-col"
    >
      <ModalHeader
        title="گفتگوها"
        onOpenChange={setIsOpen}
        action={
          <Button
            className="sm:hidden"
            color="ghost"
            variant="outlined"
            icon={<IconClose />}
            aria-label="بستن فهرست گفتگوها"
            onPress={() => setIsOpen(false)}
          />
        }
      />
      <div
        ref={scrollerRef}
        className="gap-16x flex min-h-0 flex-1 flex-col overflow-y-auto"
      >
        {children}
      </div>
    </Sheet>
  );
}
