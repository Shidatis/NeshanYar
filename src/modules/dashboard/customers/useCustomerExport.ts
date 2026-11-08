"use client";

import type { ComboOption } from "st/components/Form/Combobox/Combobox";
import { SendApi } from "st/constants/api";
import { useApiMutation } from "st/hooks/useApi";
import { saveBlob } from "st/hooks/useDownloadFile";
import { getTodayYmd } from "st/utils/utils";

export type CustomerExportAudience =
  | "all"
  | "new"
  | "most_projects"
  | "most_sales_opportunities";

export type CustomerExportFormat = "xlsx";

export const CUSTOMER_EXPORT_AUDIENCES: (ComboOption & {
  id: CustomerExportAudience;
})[] = [
  { id: "all", label: "همه مشتریان" },
  { id: "new", label: "جدید" },
  { id: "most_projects", label: "بیشترین پروژه" },
  { id: "most_sales_opportunities", label: "بیشترین فرصت فروش" },
];

export const CUSTOMER_EXPORT_FORMATS: (ComboOption & {
  id: CustomerExportFormat;
})[] = [{ id: "xlsx", label: "اکسل Xlsx." }];

export const CUSTOMER_EXPORT_COLUMNS = [
  { id: "fullName", label: "نام مشتری" },
  { id: "primaryPhone", label: "شماره موبایل" },
  { id: "type", label: "نوع مشتری" },
  { id: "status", label: "وضعیت" },
  { id: "projectOpportunity", label: "پروژه / فرصت" },
  { id: "createdAt", label: "تاریخ ایجاد" },
  { id: "lastInteraction", label: "آخرین تعامل" },
  { id: "accountManager", label: "مسئول" },
] as const;

export type CustomerExportColumn = (typeof CUSTOMER_EXPORT_COLUMNS)[number]["id"];

export const isCustomerExportAudience = (
  value: unknown,
): value is CustomerExportAudience =>
  CUSTOMER_EXPORT_AUDIENCES.some((audience) => audience.id === value);

export type CustomerExportValues = {
  audience: CustomerExportAudience;
  format: CustomerExportFormat;
  columns: Record<CustomerExportColumn, boolean>;
};

export type ExportCustomersBody = {
  audience: CustomerExportAudience;
  format: CustomerExportFormat;
  columns: CustomerExportColumn[];
};

const EXPORT_FILE_NAME = "مشتریان";

export function useExportCustomers({
  onSuccess,
}: { onSuccess?: () => void } = {}) {
  const { mutate, isPending } = useApiMutation<Blob, ExportCustomersBody>({
    url: SendApi.customersExport,
    method: "POST",
    responseType: "blob",
    hasSuccessToast: false,
    onSuccess: (blob, { format }) => {
      const date = getTodayYmd();
      saveBlob(blob, `${EXPORT_FILE_NAME}-${date}.${format}`);
      onSuccess?.();
    },
  });

  const download = ({ audience, format, columns }: CustomerExportValues) =>
    mutate({
      audience,
      format,
      columns: CUSTOMER_EXPORT_COLUMNS.map((c) => c.id).filter(
        (id) => columns[id],
      ),
    });

  return { download, isDownloading: isPending };
}