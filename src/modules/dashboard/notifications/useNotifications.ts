"use client";

import { keepPreviousData } from "@tanstack/react-query";
import { GetApi, SendApi } from "st/constants/api";
import { useApiMutation, useApiQuery } from "st/hooks/useApi";

export type NotificationCategory =
  "project" | "sales_opportunity" | "customer" | "loan" | "workspace" | "action";

export type NotificationReadFilter = "all" | "read" | "unread";

export type NotificationItem = {
  id: string;
  title: string;
  body: string;
  category: NotificationCategory;
  invitationId: string | null;
  readAt: string | null;
  createdAt: string;
};

export type NotificationList = {
  unreadCount: number;
  items: NotificationItem[];
};

export type NotificationListResponse = {
  data: NotificationList;
  meta: Record<string, unknown>;
};

export type NotificationListParams = {
  read?: NotificationReadFilter;
  category?: NotificationCategory;
};

export function useNotifications(
  { read = "all", category }: NotificationListParams = {},
  { enabled = true } = {},
) {
  const query = useApiQuery<NotificationListResponse>({
    url: GetApi.notifications.url,
    queryKey: GetApi.notifications.key,
    params: { read, category },
    queryOptions: { enabled, placeholderData: keepPreviousData },
  });
  return {
    ...query,
    unreadCount: query.data?.data.unreadCount ?? 0,
    items: query.data?.data.items ?? [],
  };
}


export function useUnreadNotificationsCount() {
  const query = useApiQuery<NotificationListResponse>({
    url: GetApi.notifications.url,
    queryKey: GetApi.notifications.key,
    params: { read: "all" },
    hasToast: false,
    queryOptions: {
      staleTime: 0,
      refetchInterval: 60_000,
      refetchOnWindowFocus: true,
    },
  });
  return query.data?.data.unreadCount ?? 0;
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
