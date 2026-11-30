"use client";

import ListFiltersToolbar, {
  createListFilter,
} from "@/components/ListFiltersToolbar";
import { DOCUMENT_SOURCE_TYPE_OPTIONS } from "./documents.types";

const SOURCE_TYPE_FILTER = createListFilter(
  "sourceType",
  "نوع عملیات: همه انواع",
  DOCUMENT_SOURCE_TYPE_OPTIONS,
);

export default function AccountingDocumentsFilters() {
  return (
    <ListFiltersToolbar
      searchPlaceholder="جستجو براساس شماره سند یا شرح سند..."
      filters={[SOURCE_TYPE_FILTER]}
      sortFilterKey="sortDir"
    />
  );
}
