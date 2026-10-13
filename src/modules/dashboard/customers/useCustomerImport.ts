"use client";

import { GetApi, SendApi } from "st/constants/api";
import { useApiMutation } from "st/hooks/useApi";
import { useDownloadFile } from "st/hooks/useDownloadFile";

export type ImportCustomersBody = {
  fileUrl: string;
};

export function useImportCustomers({
  onSuccess,
}: { onSuccess?: () => void } = {}) {
  return useApiMutation<unknown, ImportCustomersBody>({
    url: SendApi.customersImport,
    method: "POST",
    invalidateQueries: [GetApi.customers.key, GetApi.customersSummary.key],
    successMessage: "مشتریان با موفقیت بارگذاری شدند",
    onSuccess,
  });
}

export function useDownloadCustomersImportTemplate() {
  return useDownloadFile(GetApi.customersImportTemplate.url, "قالب-مشتریان");
}
