"use client";

import { GetApi, SendApi } from "st/constants/api";
import { useApiMutation, useApiQuery } from "st/hooks/useApi";

/** GET /notifications → NotificationListDto */
export type NotificationItem = {
  id: string;
  title: string;
  body: string;
  invitationId?: string | null;
  readAt?: string | null;
  createdAt: string;
  /** not in the backend yet; category chips/tags use it when present */
  category?: NotificationCategory | null;
};

export type NotificationCategory =
  "projects" | "sales_opportunities" | "customers" | "loans";

type NotificationList = { unreadCount: number; items: NotificationItem[] };
type NotificationListResponse = NotificationList | { data: NotificationList };

const unwrap = (res?: NotificationListResponse) => {
  const data = (res && "data" in res ? res.data : res) as
    NotificationList | undefined;
  return { unreadCount: data?.unreadCount ?? 0, items: data?.items ?? [] };
};

export function useNotifications({ enabled = true } = {}) {
  const query = useApiQuery<NotificationListResponse>({
    url: GetApi.notifications.url,
    queryKey: GetApi.notifications.key,
    queryOptions: { enabled },
  });
  return { ...query, ...unwrap(query.data) };
}

export function useMarkAllNotificationsRead() {
  return useApiMutation<unknown, undefined>({
    url: SendApi.notificationsReadAll,
    method: "POST",
    invalidateQueries: [GetApi.notifications.key],
    hasSuccessToast: false,
  });
}

export function useMarkNotificationRead() {
  const mutation = useApiMutation<unknown, undefined>({
    url: SendApi.notificationRead(""),
    method: "PATCH",
    invalidateQueries: [GetApi.notifications.key],
    hasSuccessToast: false,
  });
  return {
    ...mutation,
    markRead: (id: string) =>
      mutation.mutate(undefined, SendApi.notificationRead(id)),
  };
}
