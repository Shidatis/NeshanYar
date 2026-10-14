"use client";

import { useState } from "react";
import type { ComboOption } from "st/components/Form/Combobox/Combobox";
import { useToast } from "st/hooks/useToast";

/** TODO(confirm with backend): options are placeholders until the export API defines them. */
export const CUSTOMER_EXPORT_AUDIENCES: ComboOption[] = [
  { id: "all", label: "همه مشتریان" },
];

export const CUSTOMER_EXPORT_FORMATS: ComboOption[] = [
  { id: "xlsx", label: "اکسل Xlsx." },
];

export const CUSTOMER_EXPORT_COLUMNS = [
  { id: "fullName", label: "نام مشتری" },
  { id: "primaryPhone", label: "شماره موبایل" },
  { id: "type", label: "نوع مشتری" },
  { id: "status", label: "وضعیت" },
  { id: "projects", label: "پروژه / فرصت" },
  { id: "createdAt", label: "تاریخ ایجاد" },
  { id: "lastInteraction", label: "آخرین تعامل" },
  { id: "assignee", label: "مسئول" },
] as const;

export type CustomerExportColumn = (typeof CUSTOMER_EXPORT_COLUMNS)[number]["id"];

export type CustomerExportValues = {
  audience: string;
  format: string;
  columns: Record<CustomerExportColumn, boolean>;
};

/**
 * TODO(backend): there is no customers export endpoint in st/constants/api yet.
 * Once it exists, add it to GetApi and download it here with useDownloadFile
 * (passing audience / format / selected columns as the API expects).
 */
export function useExportCustomers({
  onSuccess,
}: { onSuccess?: () => void } = {}) {
  const { showToast } = useToast();
  const [isDownloading] = useState(false);

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const download = async (_values: CustomerExportValues) => {
    showToast({
      type: "error",
      content: "دانلود لیست مشتریان هنوز در دسترس نیست.",
      hasCopy: false,
      duration: 3000,
    });
    void onSuccess;
  };

  return { download, isDownloading };
}
