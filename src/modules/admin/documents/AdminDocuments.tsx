"use client";

import { IconArrowLeft, IconDocuments } from "icons";
import { useEffect, useState } from "react";
import Button from "st/components/Button";
import { useListContainer } from "st/components/ListContainer";
import { useBreakpoint } from "st/components/Table/hook/tableHook";
import AdminDocumentDetail from "./AdminDocumentDetail";
import AdminDocumentsFilters from "./AdminDocumentsFilters";
import AdminDocumentsKpis from "./AdminDocumentsKpis";
import AdminDocumentsTable from "./AdminDocumentsTable";
import type {
  AdminUserDocumentListItem,
  AdminUserDocumentsListResponse,
} from "./documents.types";

const AdminDocuments = () => {
  const { data } = useListContainer();
  const items =
    (data as AdminUserDocumentsListResponse | undefined)?.data?.items ?? [];
  const breakpoint = useBreakpoint();
  const isCompactLayout =
    breakpoint === "xs" || breakpoint === "sm" || breakpoint === "md";

  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);

  useEffect(() => {
    if (isCompactLayout) return;
    if (selectedUserId && items.some((item) => item.userId === selectedUserId)) {
      return;
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSelectedUserId(items[0]?.userId ?? null);
  }, [isCompactLayout, items, selectedUserId]);

  const openDetail = (row: AdminUserDocumentListItem) => {
    setSelectedUserId(row.userId);
  };

  if (isCompactLayout && selectedUserId) {
    return (
      <div className="p-16x gap-16x flex flex-col">
        <Button
          color="ghost"
          variant="outlined"
          iconLeft={<IconArrowLeft />}
          onPress={() => setSelectedUserId(null)}
        >
          بازگشت
        </Button>
        <AdminDocumentDetail userId={selectedUserId} />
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
          <AdminDocumentDetail userId={selectedUserId} />
        </div>
      </div>
    </div>
  );
};

export default AdminDocuments;
