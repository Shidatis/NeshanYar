"use client";

import { IconArrowLeft, IconDocuments } from "icons";
import { useEffect, useMemo, useState } from "react";
import Button from "st/components/Button";
import { useListContainer } from "st/components/ListContainer";
import { useBreakpoint } from "st/components/Table/hook/tableHook";
import AdminDocumentDetail from "./AdminDocumentDetail";
import AdminDocumentsFilters from "./AdminDocumentsFilters";
import AdminDocumentsKpis from "./AdminDocumentsKpis";
import AdminDocumentsTable from "./AdminDocumentsTable";
import type {
  AdminDocumentItem,
  AdminDocumentsListResponse,
} from "./documents.types";

const AdminDocuments = () => {
  const { data } = useListContainer();
  const items =
    (data as AdminDocumentsListResponse | undefined)?.data?.items ?? [];
  const breakpoint = useBreakpoint();
  const isCompactLayout =
    breakpoint === "xs" || breakpoint === "sm" || breakpoint === "md";

  const [selectedId, setSelectedId] = useState<string | null>(null);

  const selectedDocument = useMemo(
    () => items.find((item) => item.id === selectedId) ?? null,
    [items, selectedId],
  );

  useEffect(() => {
    if (isCompactLayout) return;
    if (selectedId && items.some((item) => item.id === selectedId)) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSelectedId(items[0]?.id ?? null);
  }, [isCompactLayout, items, selectedId]);

  const openDetail = (row: AdminDocumentItem) => {
    setSelectedId(row.id);
  };

  if (isCompactLayout && selectedDocument) {
    return (
      <div className="p-16x gap-16x flex flex-col">
        <Button
          color="ghost"
          variant="outlined"
          iconLeft={<IconArrowLeft />}
          onPress={() => setSelectedId(null)}
        >
          بازگشت
        </Button>
        <AdminDocumentDetail document={selectedDocument} />
      </div>
    );
  }

  return (
    <div className="p-16x gap-16x grid">
      <div className="gap-8x flex flex-col">
        <div className="gap-8x flex items-center">
          <IconDocuments />
          <span className="heading-b5">مدارک تابلوسازان</span>
        </div>
        <p className="body-base">
          بررسی میزان استفاده کاربران از امکانات تابلویار
        </p>
      </div>
      <AdminDocumentsKpis />
      <AdminDocumentsFilters />
      <div className="gap-16x grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(320px,380px)]">
        <AdminDocumentsTable onSelect={openDetail} />
        <div className="hidden lg:block">
          <AdminDocumentDetail document={selectedDocument} />
        </div>
      </div>
    </div>
  );
};

export default AdminDocuments;
