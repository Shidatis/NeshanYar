"use client";

import { IconCheck, IconClose } from "icons";
import { useState } from "react";
import Button from "st/components/Button";
import { LeftSheet } from "st/components/Modal";
import Spinner from "st/components/Spinner";
import Tag from "st/components/Tag";
import { ModalRefType, useModalController } from "st/hooks/ModalRef";
import { e2p } from "st/utils/parser";
import { cn } from "st/utils/utils";
import {
  type NotificationCategory,
  type NotificationItem,
  type NotificationListParams,
  useMarkAllNotificationsRead,
  useMarkNotificationRead,
  useNotifications,
} from "./useNotifications";

const CATEGORY_LABEL: Record<NotificationCategory, string> = {
  project: "پروژه‌ها",
  sales_opportunity: "فرصت‌های فروش",
  customer: "مشتریان",
  loan: "وام‌ها",
  workspace: "میزکار",
};

type FilterId = "all" | "unread" | NotificationCategory;

const FILTERS: {
  id: FilterId;
  label: string;
  params: NotificationListParams;
}[] = [
  { id: "all", label: "همه اعلان‌ها", params: { read: "all" } },
  { id: "unread", label: "خوانده نشده", params: { read: "unread" } },
  ...(Object.keys(CATEGORY_LABEL) as NotificationCategory[]).map(
    (category) => ({
      id: category,
      label: CATEGORY_LABEL[category],
      params: { read: "all" as const, category },
    }),
  ),
];
const relativeTime = (iso: string) => {
  const diff = Math.max(0, Date.now() - new Date(iso).getTime());
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return "همین الان";
  if (minutes < 60) return `${e2p(String(minutes))} دقیقه پیش`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${e2p(String(hours))} ساعت پیش`;
  return `${e2p(String(Math.floor(hours / 24)))} روز پیش`;
};

const NotificationRow = ({
  item,
  onRead,
}: {
  item: NotificationItem;
  onRead: (id: string) => void;
}) => {
  const isUnread = !item.readAt;
  return (
    <li
      className={cn(
        "gap-12x p-16x flex items-center",
        isUnread
          ? "bg-surface-infoSubtle cursor-pointer"
          : "bg-surface-default",
      )}
      onClick={isUnread ? () => onRead(item.id) : undefined}
    >
      <div className="gap-8x flex min-w-0 flex-1 flex-col">
        <p className="body-base text-font-default">{item.title}</p>
        {item.body && item.body !== item.title && (
          <p className="body-xs text-font-neutral">{item.body}</p>
        )}
        <div className="gap-8x flex items-center">
          <span className="border-border-brand text-font-brand rounded-6r px-8x py-4x body-xs border bg-surface-defaultWhite">
            {CATEGORY_LABEL[item.category] ?? item.category}
          </span>
          <span className="body-xs text-font-neutral">
            {relativeTime(item.createdAt)}
          </span>
        </div>
      </div>
      {isUnread && (
        <span
          aria-label="خوانده نشده"
          className="bg-info-500 size-2.5 shrink-0 rounded-full"
        />
      )}
    </li>
  );
};

const NotificationsPanel = ({ ref }: { ref: ModalRefType }) => {
  const { isOpen, setIsOpen } = useModalController({ ref });
  const [filter, setFilter] = useState<FilterId>("all");
  const activeFilter = FILTERS.find((it) => it.id === filter) ?? FILTERS[0];
  const {
    items: visible,
    unreadCount,
    isLoading,
  } = useNotifications(activeFilter.params, { enabled: isOpen });
  const { mutate: markAllRead, isPending: isMarkingAll } =
    useMarkAllNotificationsRead();
  const { markRead } = useMarkNotificationRead();

  return (
    <LeftSheet
      isOpen={isOpen}
      onOpenChange={setIsOpen}
      isDismissable
      modalName="اعلانات"
      modalClassName="bg-surface-defaultWhite max-w-full! sm:max-w-[480px]!"
    >
      <div className="gap-16x flex flex-col">
        <div className="gap-8x pb-16x border-border-subtle flex items-center justify-between border-b">
          <div className="gap-8x flex items-center">
            <h6 className="heading-b6 text-font-default">اعلانات</h6>
            {unreadCount > 0 && (
              <span className="bg-surface-warningSubtle text-font-warning rounded-6r px-8x py-4x body-xs">
                {e2p(String(unreadCount))} خوانده نشده
              </span>
            )}
          </div>
          <Button
            iconLeft={<IconClose />}
            color="ghost"
            shape="rounded"
            aria-label="بستن"
            onPress={() => setIsOpen(false)}
          />
        </div>

        <div className="gap-8x flex flex-wrap">
          {FILTERS.map((it) => (
            <Tag
              key={it.id}
              selected={filter === it.id}
              onChange={() => setFilter(it.id)}
            >
              {it.label}
            </Tag>
          ))}
        </div>

        <button
          type="button"
          className="gap-8x body-base text-font-default flex w-fit cursor-pointer items-center disabled:cursor-not-allowed disabled:opacity-50"
          disabled={unreadCount === 0 || isMarkingAll}
          onClick={() => markAllRead(undefined)}
        >
          علامت‌گذاری همه به عنوان خوانده شده
          <IconCheck className="size-5 shrink-0" />
        </button>

        {isLoading ? (
          <div className="py-32x flex justify-center">
            <Spinner className="size-6" />
          </div>
        ) : visible.length === 0 ? (
          <p className="body-base text-font-neutral py-32x text-center">
            اعلانی برای نمایش وجود ندارد.
          </p>
        ) : (
          <ul className="divide-border-default flex flex-col divide-y">
            {visible.map((item) => (
              <NotificationRow key={item.id} item={item} onRead={markRead} />
            ))}
          </ul>
        )}
      </div>
    </LeftSheet>
  );
};

export default NotificationsPanel;
