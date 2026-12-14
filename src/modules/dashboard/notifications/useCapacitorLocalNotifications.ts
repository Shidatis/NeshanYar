"use client";

import { LocalNotifications } from "@capacitor/local-notifications";
import { useEffect, useRef, useState } from "react";
import { GetApi } from "st/constants/api";
import { useApiQuery } from "st/hooks/useApi";
import { isCapacitorNative } from "@/modules/capacitor/isCapacitorNative";
import {
  NATIVE_NOTIF_CHANNEL_ID,
  NATIVE_NOTIF_CHANNEL_NAME,
  NATIVE_NOTIF_POLL_MS,
  NATIVE_NOTIF_SEEN_KEY,
  NATIVE_NOTIF_SMOKE_KEY,
} from "./nativeNotification.constants";
import {
  normalizeNotificationId,
  readSeenIds,
  toLocalNotificationId,
  writeSeenIds,
} from "./nativeNotificationIds";
import type { NotificationItem, NotificationListResponse } from "./useNotifications";

async function ensureAndroidChannel(): Promise<void> {
  try {
    await LocalNotifications.createChannel({
      id: NATIVE_NOTIF_CHANNEL_ID,
      name: NATIVE_NOTIF_CHANNEL_NAME,
      importance: 5,
      visibility: 1,
      sound: "default",
      vibration: true,
    });
  } catch {
    // Channel may already exist; ignore.
  }
}

async function ensurePermission(): Promise<boolean> {
  const current = await LocalNotifications.checkPermissions();
  if (current.display === "granted") return true;
  const requested = await LocalNotifications.requestPermissions();
  return requested.display === "granted";
}

async function showLocalNotifications(items: NotificationItem[]): Promise<void> {
  if (items.length === 0) return;

  try {
    await LocalNotifications.schedule({
      notifications: items.map((item) => ({
        id: toLocalNotificationId(normalizeNotificationId(item.id)),
        title: item.title || "اعلان جدید",
        body: item.body || "",
        channelId: NATIVE_NOTIF_CHANNEL_ID,
        extra: { notificationId: normalizeNotificationId(item.id) },
        schedule: {
          at: new Date(Date.now() + 500),
          allowWhileIdle: true,
        },
        isExactNotification: false,
      })),
    });
  } catch (error) {
    console.warn("[capacitor-local-notif] schedule failed", error);
  }
}

function unreadItems(items: NotificationItem[]): NotificationItem[] {
  return items.filter((item) => !item.readAt);
}

/**
 * Reuses the same REST notifications feed as the bell (`read=all`),
 * then raises system Local Notifications for newly unread rows.
 */
export function useCapacitorLocalNotifications(enabled = true) {
  const [native, setNative] = useState(false);
  const [permissionReady, setPermissionReady] = useState(false);
  const primedRef = useRef(false);
  const lastUnreadCountRef = useRef<number | null>(null);

  useEffect(() => {
    setNative(isCapacitorNative());
  }, []);

  const active = enabled && native;

  useEffect(() => {
    if (!active) {
      setPermissionReady(false);
      return;
    }
    let cancelled = false;

    (async () => {
      try {
        const granted = await ensurePermission();
        if (cancelled || !granted) {
          console.warn("[capacitor-local-notif] permission not granted");
          return;
        }
        await ensureAndroidChannel();
        if (cancelled) return;

        if (!localStorage.getItem(NATIVE_NOTIF_SMOKE_KEY)) {
          await showLocalNotifications([
            {
              id: "smoke-local",
              title: "تابلویار",
              body: "اعلان سیستمی فعال شد.",
              category: "action",
              invitationId: null,
              readAt: null,
              createdAt: new Date().toISOString(),
            },
          ]);
          localStorage.setItem(NATIVE_NOTIF_SMOKE_KEY, "1");
        }

        setPermissionReady(true);
      } catch (error) {
        console.warn("[capacitor-local-notif] setup failed", error);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [active]);

  // Same endpoint/params as NotificationBell so we share a working cache.
  const query = useApiQuery<NotificationListResponse>({
    url: GetApi.notifications.url,
    queryKey: GetApi.notifications.key,
    params: { read: "all" },
    hasToast: false,
    queryOptions: {
      enabled: active,
      staleTime: 0,
      refetchInterval: NATIVE_NOTIF_POLL_MS,
      refetchOnWindowFocus: true,
      refetchIntervalInBackground: true,
    },
  });

  useEffect(() => {
    if (!active || !permissionReady) return;
    if (!query.data?.data) return;

    const items = query.data.data.items ?? [];
    const unread = unreadItems(items);
    const unreadCount = query.data.data.unreadCount ?? unread.length;
    const seen = readSeenIds(localStorage.getItem(NATIVE_NOTIF_SEEN_KEY));

    if (!primedRef.current) {
      for (const item of unread) {
        seen.add(normalizeNotificationId(item.id));
      }
      writeSeenIds(seen);
      primedRef.current = true;
      lastUnreadCountRef.current = unreadCount;
      console.info(
        "[capacitor-local-notif] primed",
        unread.length,
        "unread; count=",
        unreadCount,
      );
      return;
    }

    const fresh = unread.filter(
      (item) => !seen.has(normalizeNotificationId(item.id)),
    );

    const countIncreased =
      lastUnreadCountRef.current !== null &&
      unreadCount > lastUnreadCountRef.current;

    lastUnreadCountRef.current = unreadCount;

    if (fresh.length === 0) {
      if (countIncreased) {
        console.warn(
          "[capacitor-local-notif] unreadCount increased but no fresh items in list",
          unreadCount,
        );
      }
      return;
    }

    for (const item of fresh) {
      seen.add(normalizeNotificationId(item.id));
    }
    writeSeenIds(seen);

    console.info(
      "[capacitor-local-notif] showing",
      fresh.length,
      "backend notification(s)",
    );
    void showLocalNotifications(fresh);
  }, [active, permissionReady, query.dataUpdatedAt, query.data]);
}
