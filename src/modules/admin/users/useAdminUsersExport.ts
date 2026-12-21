"use client";

import { SendApi } from "st/constants/api";
import { useApiMutation } from "st/hooks/useApi";
import { saveBlob } from "st/hooks/useDownloadFile";
import { getTodayYmd } from "st/utils/utils";

export const ADMIN_USER_EXPORT_FORMATS = [
  { id: "xlsx", label: "اکسل Xlsx." },
] as const;

export const ADMIN_USER_EXPORT_COLUMNS = [
  { id: "fullName", label: "نام مشتری" },
  { id: "phone", label: "شماره موبایل" },
  { id: "workspaceCount", label: "میزکار" },
  { id: "planTitle", label: "اشتراک" },
  { id: "subscriptionStartsAt", label: "تاریخ شروع اشتراک" },
  { id: "subscriptionEndsAt", label: "تاریخ پایان اشتراک" },
  { id: "subscriptionBucket", label: "وضعیت" },
] as const;

export type AdminUserExportFormat =
  (typeof ADMIN_USER_EXPORT_FORMATS)[number]["id"];

export type AdminUserExportColumn =
  (typeof ADMIN_USER_EXPORT_COLUMNS)[number]["id"];

export type AdminUserExportValues = {
  format: AdminUserExportFormat;
  columns: Record<AdminUserExportColumn, boolean>;
};

export type AdminUserExportFilters = {
  search?: string;
  accountStatus?: string;
  planCode?: string;
  subscriptionBucket?: string;
  sort?: string;
};

export type ExportAdminUsersBody = AdminUserExportFilters & {
  format: AdminUserExportFormat;
  columns: AdminUserExportColumn[];
};

const EXPORT_FILE_NAME = "کاربران";

const EXPORT_FILTER_KEYS = [
  "search",
  "accountStatus",
  "planCode",
  "subscriptionBucket",
  "sort",
] as const;

export const pickAdminUserExportFilters = (
  filters: Record<string, unknown>,
): AdminUserExportFilters => {
  const next: AdminUserExportFilters = {};
  for (const key of EXPORT_FILTER_KEYS) {
    const value = filters[key];
    if (typeof value === "string" && value.trim()) next[key] = value;
  }
  return next;
};

export function useAdminUsersExport({
  onSuccess,
}: { onSuccess?: () => void } = {}) {
  const { mutate, isPending } = useApiMutation<Blob, ExportAdminUsersBody>({
    url: SendApi.adminExportUsers,
    method: "POST",
    responseType: "blob",
    hasSuccessToast: false,
    onSuccess: (blob, { format }) => {
      saveBlob(blob, `${EXPORT_FILE_NAME}-${getTodayYmd()}.${format}`);
      onSuccess?.();
    },
  });

  const download = (
    { format, columns }: AdminUserExportValues,
    filters: AdminUserExportFilters,
  ) =>
    mutate({
      ...filters,
      format,
      columns: ADMIN_USER_EXPORT_COLUMNS.map((column) => column.id).filter(
        (id) => columns[id],
      ),
    });

  return { download, isDownloading: isPending };
}
