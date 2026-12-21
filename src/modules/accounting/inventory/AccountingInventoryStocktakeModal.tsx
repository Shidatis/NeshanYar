"use client";

import { useAccountingWrite } from "@/modules/dashboard/subscription/useAccountingWrite";
import { useNotifyPlanLock } from "@/modules/dashboard/subscription/planLockNotice";

import ModalFooter from "@/components/modals/ModalFooter";
import ModalHeader from "@/components/modals/ModalHeader";
import { useEffect, useMemo, useState } from "react";
import Button from "st/components/Button";
import TextInput from "st/components/Form/TextInput";
import { ResponsiveModal } from "st/components/Modal";
import Spinner from "st/components/Spinner";
import {
  SearchBar,
  TableResponsiveOffline,
  type Column,
  type MobileCardConfig,
} from "st/components/Table";
import { useBreakpoint } from "st/components/Table/hook/tableHook";
import Tag from "st/components/Tag";
import { GetApi, SendApi } from "st/constants/api";
import { ModalRefType, useModalController } from "st/hooks/ModalRef";
import { useApiMutation, useApiQuery } from "st/hooks/useApi";
import { formatNumber } from "st/utils/parser";
import { cn } from "st/utils/utils";
import type { AccountingInventoryItem } from "./inventory.types";

type InventoryListResponse =
  | AccountingInventoryItem[]
  | {
      items?: AccountingInventoryItem[];
      data?:
        | AccountingInventoryItem[]
        | { items?: AccountingInventoryItem[] };
    };

type StocktakeRow = {
  id: string;
  name: string;
  systemQuantity: number;
  actualText: string;
};

const unwrapItems = (response?: InventoryListResponse | null) => {
  if (!response) return [];
  if (Array.isArray(response)) return response;
  if (Array.isArray(response.items)) return response.items;
  if (Array.isArray(response.data)) return response.data;
  if (response.data && Array.isArray(response.data.items)) {
    return response.data.items;
  }
  return [];
};

const toNumber = (value: string) => {
  const trimmed = value.replace(/,/g, "").trim();
  if (!trimmed) return null;
  const n = Number(trimmed);
  return Number.isFinite(n) ? n : null;
};

const formatQuantity = (value?: number | null) =>
  value == null ? "—" : formatNumber(value, "en");

const getDiff = (row: StocktakeRow) => {
  const actual = toNumber(row.actualText);
  if (actual == null) return null;
  return actual - row.systemQuantity;
};

const isEdited = (row: StocktakeRow) => {
  const diff = getDiff(row);
  return diff != null && diff !== 0;
};

export default function AccountingInventoryStocktakeModal({
  ref,
}: {
  ref: ModalRefType;
}) {
  const canWrite = useAccountingWrite();
  const notifyPlanLock = useNotifyPlanLock();
  const { isOpen, close } = useModalController({
    ref,
    onClose: () => {
      setSearch("");
      setShowEdited(true);
      setShowUnchanged(true);
      setRows([]);
    },
  });
  const breakpoint = useBreakpoint();
  const isMobile = breakpoint === "xs" || breakpoint === "sm";

  const [search, setSearch] = useState("");
  const [showEdited, setShowEdited] = useState(true);
  const [showUnchanged, setShowUnchanged] = useState(true);
  const [rows, setRows] = useState<StocktakeRow[]>([]);

  const { data, isLoading, isError, refetch, isFetching } = useApiQuery<
    InventoryListResponse
  >({
    url: GetApi.accountingInventory.url,
    queryKey: [...GetApi.accountingInventory.key, "stocktake"],
    params: { limit: 500, page: 1 },
    queryOptions: { enabled: isOpen },
  });

  useEffect(() => {
    if (!isOpen || isLoading || isFetching) return;
    const items = unwrapItems(data);
    setRows(
      items.map((item) => ({
        id: item.id,
        name: item.name,
        systemQuantity: item.quantity ?? 0,
        actualText: formatNumber(item.quantity ?? 0, "en"),
      })),
    );
  }, [isOpen, isLoading, isFetching, data]);

  const { mutate, isPending } = useApiMutation({
    url: SendApi.stocktakeAccountingInventory,
    method: "POST",
    successMessage: "انبارگردانی با موفقیت ثبت شد",
    invalidateQueries: [
      GetApi.accountingInventory.key,
      GetApi.accountingInventoryReport.key,
    ],
    onSuccess: () => close(),
  });

  const handleOpenChange = (open: boolean) => {
    if (!open) close();
  };

  const updateActual = (id: string, value?: string) => {
    setRows((prev) =>
      prev.map((row) =>
        row.id === id ? { ...row, actualText: value ?? "" } : row,
      ),
    );
  };

  const filteredRows = useMemo(() => {
    const query = search.trim().toLowerCase();
    return rows.filter((row) => {
      if (query && !row.name.toLowerCase().includes(query)) return false;
      const edited = isEdited(row);
      if (showEdited && showUnchanged) return true;
      if (!showEdited && !showUnchanged) return true;
      if (showEdited && edited) return true;
      if (showUnchanged && !edited) return true;
      return false;
    });
  }, [rows, search, showEdited, showUnchanged]);

  const handleSubmit = () => {
    if (!canWrite) {
      notifyPlanLock?.("accounting");
      return;
    }
    const lines = rows
      .map((row) => {
        const actualQuantity = toNumber(row.actualText);
        if (actualQuantity == null || actualQuantity < 0) return null;
        return { productId: row.id, actualQuantity };
      })
      .filter((line): line is { productId: string; actualQuantity: number } =>
        Boolean(line),
      );

    if (!lines.length) return;
    mutate({ lines });
  };

  const renderDiff = (row: StocktakeRow) => {
    const diff = getDiff(row);
    if (diff == null || diff === 0) {
      return <span className="text-font-brand">—</span>;
    }
    return (
      <span
        className={cn(
          diff > 0 ? "text-font-success" : "text-font-error",
        )}
      >
        {formatNumber(diff, "en")}
      </span>
    );
  };

  const renderStatus = (row: StocktakeRow) => {
    const edited = isEdited(row);
    return (
      <span className={edited ? "text-font-accent" : "text-font-neutral"}>
        {edited ? "ویرایش شده" : "بدون تغییر"}
      </span>
    );
  };

  const columns: Column<StocktakeRow>[] = [
    {
      field: "name",
      title: "کالا",
      hasFullSize: true,
      render: ({ rowData }) => (
        <span className="text-font-brand truncate" title={rowData.name}>
          {rowData.name || "—"}
        </span>
      ),
    },
    {
      field: "systemQuantity",
      title: "موجودی سیستم",
      render: ({ rowData }) => (
        <span className="text-font-brand">
          {formatQuantity(rowData.systemQuantity)}
        </span>
      ),
    },
    {
      field: "actualText",
      title: "موجودی واقعی",
      render: ({ rowData }) => (
        <TextInput
          value={rowData.actualText}
          onChange={(value) => updateActual(rowData.id, value)}
          number
          hasDecimal
          hasSeparator={false}
          className="min-w-[7rem]"
        />
      ),
    },
    {
      field: "diff",
      title: "اختلاف",
      render: ({ rowData }) => renderDiff(rowData),
    },
    {
      field: "status",
      title: "وضعیت",
      render: ({ rowData }) => renderStatus(rowData),
    },
  ];

  const mobile: MobileCardConfig<StocktakeRow> = {
    title: {
      field: "name",
      render: ({ rowData }) => `کالا: ${rowData.name || "—"}`,
    },
    subtitle: {
      field: "systemQuantity",
      render: ({ rowData }) =>
        `موجودی سیستم: ${formatQuantity(rowData.systemQuantity)}`,
    },
    summary: [
      {
        type: "custom",
        cols: 2,
        render: ({ rowData }) => (
          <div className="gap-12x flex w-full flex-col">
            <span className="body-base text-font-neutral">موجودی واقعی</span>
            <TextInput
              value={rowData.actualText}
              onChange={(value) => updateActual(rowData.id, value)}
              number
              hasDecimal
              hasSeparator={false}
            />
          </div>
        ),
      },
      {
        type: "custom",
        render: ({ rowData }) => (
          <div className="gap-4x flex w-full flex-col">
            <span className="body-base text-font-neutral">اختلاف</span>
            {renderDiff(rowData)}
          </div>
        ),
      },
      {
        type: "custom",
        render: ({ rowData }) => (
          <div className="gap-4x flex w-full flex-col">
            <span className="body-base text-font-neutral">وضعیت</span>
            {renderStatus(rowData)}
          </div>
        ),
      },
    ],
  };

  const filters = (
    <div
      className={cn(
        "gap-8x flex",
        isMobile ? "w-full" : "shrink-0 items-start",
      )}
    >
      <Tag
        selected={showEdited}
        onChange={setShowEdited}
        className={isMobile ? "flex-1 justify-center" : undefined}
      >
        ویرایش شده‌ها
      </Tag>
      <Tag
        selected={showUnchanged}
        onChange={setShowUnchanged}
        className={isMobile ? "flex-1 justify-center" : undefined}
      >
        بدون تغییرها
      </Tag>
    </div>
  );

  return (
    <ResponsiveModal
      isOpen={isOpen}
      onOpenChange={handleOpenChange}
      modalName="accounting-inventory-stocktake"
      desktopModalClassName="w-[1100px] max-w-[96vw]"
    >
      <form
        className="gap-24x flex flex-col"
        onSubmit={(event) => {
          event.preventDefault();
          handleSubmit();
        }}
      >
        <ModalHeader
          title="انبارگردانی"
          description="مدیریت و انبارگردانی محصولات"
          onOpenChange={handleOpenChange}
        />

        {isLoading || isFetching ? (
          <div className="py-48x flex items-center justify-center">
            <Spinner />
          </div>
        ) : isError ? (
          <div className="gap-8x flex flex-col">
            <p role="alert">خطا در دریافت کالاهای انبار.</p>
            <Button onPress={() => refetch()}>تلاش مجدد</Button>
          </div>
        ) : (
          <div className="gap-16x flex flex-col">
            <div
              className={cn(
                "gap-16x flex",
                isMobile ? "flex-col" : "items-end",
              )}
            >
              {isMobile ? (
                <>
                  <SearchBar
                    placeholder="جستجو براساس نام کالا ..."
                    search={search}
                    onSearchChange={(value) => setSearch(value ?? "")}
                    clear
                    className="w-full"
                  />
                  {filters}
                </>
              ) : (
                <>
                  {filters}
                  <SearchBar
                    placeholder="جستجو براساس نام کالا ..."
                    search={search}
                    onSearchChange={(value) => setSearch(value ?? "")}
                    clear
                    className="min-w-0 flex-1"
                  />
                </>
              )}
            </div>

            <TableResponsiveOffline
              columns={columns}
              data={filteredRows}
              mobile={mobile}
              rowKey="id"
              variant="primary"
              className="min-w-0"
              emptyState={{ title: "کالایی برای انبارگردانی یافت نشد" }}
            />
          </div>
        )}

        <ModalFooter
          onOpenChange={handleOpenChange}
          cancelButtonText="لغو و بازگشت"
          submitButtonText="ثبت انبارگردانی"
          isPending={isPending}
          actionsEnd
          planLocked={!canWrite} planFeature="accounting"
          />
      </form>
    </ResponsiveModal>
  );
}
