"use client";

import ModalHeader from "@/components/modals/ModalHeader";
import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import Button from "st/components/Button";
import { ResponsiveModal } from "st/components/Modal";
import Spinner from "st/components/Spinner";
import {
  SearchBar,
  TableResponsiveOffline,
  type Column,
  type MobileCardConfig,
} from "st/components/Table";
import { GetApi } from "st/constants/api";
import { ModalRefType, useModalController } from "st/hooks/ModalRef";
import { useApiQuery } from "st/hooks/useApi";
import { saveBlob } from "st/hooks/useDownloadFile";
import { formatNumber } from "st/utils/parser";
import { getTodayYmd } from "st/utils/utils";
import type { AccountingInventoryReportItem } from "./inventory.types";

type ReportResponse =
  | AccountingInventoryReportItem[]
  | {
      items?: AccountingInventoryReportItem[];
      data?:
        | AccountingInventoryReportItem[]
        | { items?: AccountingInventoryReportItem[] };
    };

const REPORT_INTRO =
  "مجموع گردش‌ها از ابتدای ثبت اطلاعات تا امروز؛ مقدار هر کالا با واحد خودش نمایش داده می‌شود.";

const PRINT_CSS = `@media print {
  @page {
    size: A4 landscape;
    margin: 12mm;
  }
  body:has([data-inventory-report-print]) :not([data-inventory-report-print], [data-inventory-report-print] *, :has([data-inventory-report-print])) {
    display: none !important;
  }
  [data-inventory-report-print] {
    display: block !important;
    position: static !important;
    width: 100% !important;
    max-width: none !important;
    margin: 0 !important;
    padding: 0 !important;
    background: white !important;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
}`;

const unwrapItems = (response?: ReportResponse | null) => {
  if (!response) return [];
  if (Array.isArray(response)) return response;
  if (Array.isArray(response.items)) return response.items;
  if (Array.isArray(response.data)) return response.data;
  if (response.data && Array.isArray(response.data.items)) {
    return response.data.items;
  }
  return [];
};

const formatQuantity = (value?: number | null) =>
  value == null ? "—" : formatNumber(value, "en");

const csvEscape = (value: string) => `"${value.replace(/"/g, '""')}"`;

const ReportPrintFrame = ({
  items,
}: {
  items: AccountingInventoryReportItem[];
}) => (
  <div data-inventory-report-print className="hidden print:block" dir="rtl">
    <style>{PRINT_CSS}</style>
    <div className="gap-16x flex flex-col">
      <div className="gap-8x flex flex-col">
        <h6 className="heading-b6">گزارش انبار</h6>
        <p className="body-base">{REPORT_INTRO}</p>
      </div>
      <table className="border-border-subtle w-full border-collapse text-start">
        <thead>
          <tr className="bg-surface-brandSubtle">
            <th className="body-base p-8x font-medium">کالا</th>
            <th className="body-base p-8x font-medium">واحد</th>
            <th className="body-base p-8x font-medium">کل ورود</th>
            <th className="body-base p-8x font-medium">کل خروج</th>
            <th className="body-base p-8x font-medium">
              ضایعات ثبت‌شده و برگشت فروش
            </th>
            <th className="body-base p-8x font-medium">موجودی فعلی</th>
            <th className="body-base p-8x font-medium">تعداد گردش</th>
            <th className="body-base p-8x font-medium">اصلاح انبارگردانی</th>
          </tr>
        </thead>
        <tbody>
          {items.map((row) => (
            <tr key={row.id} className="border-border-subtle border-t">
              <td className="body-base p-8x">{row.name || "—"}</td>
              <td className="body-base p-8x">{row.unit || "—"}</td>
              <td className="body-base p-8x tabular-nums">
                {formatQuantity(row.inward)}
              </td>
              <td className="body-base p-8x tabular-nums">
                {formatQuantity(row.outward)}
              </td>
              <td className="body-base p-8x tabular-nums">
                {formatQuantity(row.waste)}
              </td>
              <td className="body-base p-8x tabular-nums">
                {formatQuantity(row.quantity)}
              </td>
              <td className="body-base p-8x tabular-nums">
                {formatQuantity(row.movements)}
              </td>
              <td className="body-base p-8x tabular-nums">
                {formatQuantity(row.stocktakes)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
);

export default function AccountingInventoryReportModal({
  ref,
}: {
  ref: ModalRefType;
}) {
  const [mounted, setMounted] = useState(false);
  const [search, setSearch] = useState("");
  const { isOpen, close } = useModalController({
    ref,
    onClose: () => setSearch(""),
  });

  const { data, isLoading, isError, refetch } = useApiQuery<ReportResponse>({
    url: GetApi.accountingInventoryReport.url,
    queryKey: GetApi.accountingInventoryReport.key,
    queryOptions: { enabled: isOpen },
  });

  const items = useMemo(() => unwrapItems(data), [data]);
  const filteredItems = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return items;
    return items.filter((item) => item.name?.toLowerCase().includes(query));
  }, [items, search]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);

  const handleOpenChange = (open: boolean) => {
    if (!open) close();
  };

  const handlePrint = () => {
    const previousTitle = document.title;
    const restore = () => {
      document.title = previousTitle;
      window.removeEventListener("afterprint", restore);
    };
    document.title = "گزارش-انبار";
    window.addEventListener("afterprint", restore);
    window.print();
  };

  const handleDownloadCsv = () => {
    const headers = [
      "کالا",
      "واحد",
      "کل ورود",
      "کل خروج",
      "ضایعات ثبت‌شده و برگشت فروش",
      "موجودی فعلی",
      "تعداد گردش",
      "اصلاح انبارگردانی",
    ];
    const lines = [
      headers.map(csvEscape).join(","),
      ...filteredItems.map((row) =>
        [
          row.name ?? "",
          row.unit ?? "",
          String(row.inward ?? ""),
          String(row.outward ?? ""),
          String(row.waste ?? ""),
          String(row.quantity ?? ""),
          String(row.movements ?? ""),
          String(row.stocktakes ?? ""),
        ]
          .map(csvEscape)
          .join(","),
      ),
    ];
    const blob = new Blob(["\uFEFF" + lines.join("\n")], {
      type: "text/csv;charset=utf-8;",
    });
    saveBlob(blob, `گزارش-انبار-${getTodayYmd()}.csv`);
  };

  const columns: Column<AccountingInventoryReportItem>[] = [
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
      field: "unit",
      title: "واحد",
      render: ({ rowData }) => (
        <span className="text-font-brand">{rowData.unit || "—"}</span>
      ),
    },
    {
      field: "inward",
      title: "کل ورود",
      render: ({ rowData }) => (
        <span className="text-font-brand">
          {formatQuantity(rowData.inward)}
        </span>
      ),
    },
    {
      field: "outward",
      title: "کل خروج",
      render: ({ rowData }) => (
        <span className="text-font-brand">
          {formatQuantity(rowData.outward)}
        </span>
      ),
    },
    {
      field: "waste",
      title: "ضایعات ثبت‌شده و برگشت فروش",
      render: ({ rowData }) => (
        <span className="text-font-brand">{formatQuantity(rowData.waste)}</span>
      ),
    },
    {
      field: "quantity",
      title: "موجودی فعلی",
      render: ({ rowData }) => (
        <span className="text-font-brand">
          {formatQuantity(rowData.quantity)}
        </span>
      ),
    },
    {
      field: "movements",
      title: "تعداد گردش",
      render: ({ rowData }) => (
        <span className="text-font-brand">
          {formatQuantity(rowData.movements)}
        </span>
      ),
    },
    {
      field: "stocktakes",
      title: "اصلاح انبارگردانی",
      render: ({ rowData }) => (
        <span className="text-font-brand">
          {formatQuantity(rowData.stocktakes)}
        </span>
      ),
    },
  ];

  const mobile: MobileCardConfig<AccountingInventoryReportItem> = {
    title: {
      field: "name",
      render: ({ rowData }) => (
        <span className="text-font-brand">{rowData.name || "—"}</span>
      ),
    },
    subtitle: {
      label: "واحد",
      field: "unit",
      render: ({ rowData }) => rowData.unit || "—",
    },
    summary: [
      {
        label: "کل ورود",
        field: "inward",
        render: ({ rowData }) => formatQuantity(rowData.inward),
      },
      {
        label: "کل خروج",
        field: "outward",
        render: ({ rowData }) => formatQuantity(rowData.outward),
      },
      {
        label: "ضایعات ثبت‌شده و برگشت فروش",
        field: "waste",
        cols: 2,
        render: ({ rowData }) => formatQuantity(rowData.waste),
      },
      {
        label: "موجودی فعلی",
        field: "quantity",
        render: ({ rowData }) => formatQuantity(rowData.quantity),
      },
      {
        label: "تعداد گردش",
        field: "movements",
        render: ({ rowData }) => formatQuantity(rowData.movements),
      },
      {
        label: "اصلاح انبارگردانی",
        field: "stocktakes",
        cols: 2,
        render: ({ rowData }) => formatQuantity(rowData.stocktakes),
      },
    ],
  };

  return (
    <>
      <ResponsiveModal
        isOpen={isOpen}
        onOpenChange={handleOpenChange}
        modalName="accounting-inventory-report"
        desktopModalClassName="w-[1100px] max-w-[96vw] print:hidden"
        sheetModalClassName="print:hidden"
        desktopOverlayClassName="print:hidden"
        sheetOverlayClassName="print:hidden"
      >
        <div className="gap-24x flex flex-col print:hidden">
          <ModalHeader
            title="گزارش انبار"
            description={REPORT_INTRO}
            onOpenChange={handleOpenChange}
          />

          {isLoading ? (
            <div className="py-48x flex items-center justify-center">
              <Spinner />
            </div>
          ) : isError ? (
            <div className="gap-8x flex flex-col">
              <p role="alert">خطا در دریافت گزارش انبار.</p>
              <Button onPress={() => refetch()}>تلاش مجدد</Button>
            </div>
          ) : (
            <div className="gap-16x flex flex-col">
              <SearchBar
                placeholder="جستجو براساس نام کالا ..."
                search={search}
                onSearchChange={(value) => setSearch(value ?? "")}
                clear
                className="w-full"
              />
              <TableResponsiveOffline
                columns={columns}
                data={filteredItems}
                mobile={mobile}
                rowKey="id"
                variant="primary"
                className="min-w-0"
                emptyState={{ title: "گزارشی برای نمایش وجود ندارد" }}
              />
            </div>
          )}

          <div className="pt-12x gap-16x border-border-subtle flex flex-col-reverse border-t border-dashed sm:flex-row">
            <Button color="ghost" className="w-full" onPress={close}>
              بازگشت
            </Button>
            <Button
              variant="outlined"
              color="primary"
              className="w-full"
              onPress={handleDownloadCsv}
              isDisabled={isLoading || isError || !filteredItems.length}
            >
              دانلود CSV
            </Button>
            <Button
              className="w-full"
              onPress={handlePrint}
              isDisabled={isLoading || isError || !filteredItems.length}
            >
              چاپ گزارش انبار
            </Button>
          </div>
        </div>
      </ResponsiveModal>

      {mounted &&
        isOpen &&
        createPortal(
          <ReportPrintFrame items={filteredItems} />,
          document.body,
        )}
    </>
  );
}
