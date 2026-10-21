"use client";

import { IconBell } from "icons";
import { useEffect, useRef, useState } from "react";
import Button from "st/components/Button";
import { useUnreadNotificationsCount } from "./useNotifications";

const formatCount = (count: number) =>
  count > 99 ? `${"99"}+` : String(count);

const NotificationBell = ({ onPress }: { onPress: () => void }) => {
  const unreadCount = useUnreadNotificationsCount();
  const previousCount = useRef(0);
  const [ringKey, setRingKey] = useState(0);

  useEffect(() => {
    if (unreadCount > previousCount.current) {
      setRingKey((key) => key + 1);
    }
    previousCount.current = unreadCount;
  }, [unreadCount]);

  // Installed-app icon badge (PWA); unsupported browsers just skip it.
  useEffect(() => {
    if (typeof navigator === "undefined" || !("setAppBadge" in navigator)) return;
    const result =
      unreadCount > 0
        ? navigator.setAppBadge(unreadCount)
        : navigator.clearAppBadge();
    result.catch(() => {});
  }, [unreadCount]);

  const label =
    unreadCount > 0 ? `اعلانات، ${unreadCount} خوانده نشده` : "اعلانات";

  return (
    <span className="relative inline-flex">
      <Button
        iconLeft={
          <span
            key={ringKey}
            className={ringKey > 0 ? "bell-hop inline-flex" : "inline-flex"}
          >
            <IconBell />
          </span>
        }
        color="ghost"
        aria-label={label}
        shape="rounded"
        className="border-border-subtle bg-surface-defaultWhite hover:bg-surface-subtle pressed:bg-surface-muted overflow-visible"
        onPress={onPress}
      />
      {unreadCount > 0 && (
        <span
          key={`badge-${ringKey}`}
          aria-hidden="true"
          className="badge-pop bg-surface-errorSubtle text-font-warning ring-surface-defaultWhite body-xs pointer-events-none absolute -start-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full px-1 leading-none font-bold ring-2"
        >
          {formatCount(unreadCount)}
        </span>
      )}
    </span>
  );
};

export default NotificationBell;
