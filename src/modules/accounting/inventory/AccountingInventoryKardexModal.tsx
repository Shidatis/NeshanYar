"use client";

import ModalHeader from "@/components/modals/ModalHeader";
import { useMemo } from "react";
import Button from "st/components/Button";
import { ResponsiveModal } from "st/components/Modal";
import Spinner from "st/components/Spinner";
import {
  TableResponsiveOffline,
  type Column,
  type MobileCardConfig,
} from "st/components/Table";
import { GetApi } from "st/constants/api";
import { ModalRefType, useModalController } from "st/hooks/ModalRef";
import { useApiQuery } from "st/hooks/useApi";
import { formatNumber, p2e } from "st/utils/parser";
import { toJalali } from "st/utils/utils";
import {
  movementTypeLabel,
  type AccountingInventoryItem,
  type AccountingInventoryMovement,
} from "./inventory.types";

type MovementsResponse =
  | AccountingInventoryMovement[]
  | {
      items?: AccountingInventoryMovement[];
      data?:
        | AccountingInventoryMovement[]
        | { items?: AccountingInventoryMovement[] };
    };

const unwrapMovements = (response?: MovementsResponse | null) => {
  const items = (() => {
    if (!response) return [];
    if (Array.isArray(response)) return response;
    if (Array.isArray(response.items)) return response.items;
    if (Array.isArray(response.data)) return response.data;
    if (response.data && Array.isArray(response.data.items)) {
      return response.data.items;
    }
    return [];
  })();

  return items.map((item, index) => ({
    ...item,
    id: item.id || `${item.date}-${index}`,
  }));
};

const formatQuantity = (value?: number | null) =>
  value == null ? "—" : formatNumber(value, "en");

const formatDateTime = (value?: string | null) => {
  if (!value) return "—";
  const parts = toJalali(value, true, true);
  const text =
    typeof parts === "string" ? parts : `${parts.date}، ${parts.time}`;
  return p2e(text);
};

const textOrDash = (value?: string | null) => value?.trim() || "—";

const QuantityValue = ({
  value,
  unit,
}: {
  value?: number | null;
  unit?: string | null;
}) => (
  <span className="gap-2x flex flex-col">
    <span>{formatQuantity(value)}</span>
    {unit ? <span className="caption-md text-font-neutral">{unit}</span> : null}
  </span>
);

export default function AccountingInventoryKardexModal({
  ref,
}: {
  ref: ModalRefType;
}) {
  const {
    isOpen,
    close,
    payload: product,
  } = useModalController<AccountingInventoryItem>({ ref });
  const productId = product?.id ?? "";

  const { data, isLoading, isError, refetch } = useApiQuery<MovementsResponse>({
    url: GetApi.accountingInventoryMovements.url(productId),
    queryKey: GetApi.accountingInventoryMovements.key(productId),
    queryOptions: { enabled: isOpen && !!productId },
  });

  const movements = useMemo(() => unwrapMovements(data), [data]);
  const productName = product?.name?.trim() || "—";
  const unit = product?.unit?.trim() || null;

  const handleOpenChange = (open: boolean) => {
    if (!open) close();
  };

  const columns: Column<AccountingInventoryMovement>[] = [
    {
      field: "date",
      title: "تاریخ",
      maxWidth: 160,
      className: "ltr",
      render: ({ rowData }) => formatDateTime(rowData.date),
    },
    {
      field: "type",
      title: "نوع گردش",
      render: ({ rowData }) => movementTypeLabel(rowData.type),
    },
    {
      field: "quantityIn",
      title: "ورود",
      render: ({ rowData }) => formatQuantity(rowData.quantityIn),
    },
    {
      field: "quantityOut",
      title: "خروج",
      render: ({ rowData }) => formatQuantity(rowData.quantityOut),
    },
    {
      field: "balance",
      title: "مانده",
      render: ({ rowData }) => formatQuantity(rowData.balance),
    },
    {
      field: "reason",
      title: "علت",
      render: ({ rowData }) => textOrDash(rowData.reason),
    },
    {
      field: "description",
      title: "توضیحات",
      hasFullSize: true,
      render: ({ rowData }) => textOrDash(rowData.description),
    },
    {
      field: "invoiceNumber",
      title: "فاکتور",
      render: ({ rowData }) => textOrDash(rowData.invoiceNumber),
    },
  ];

  const mobile: MobileCardConfig<AccountingInventoryMovement> = {
    title: {
      field: "date",
      render: ({ rowData }) => `تاریخ: ${formatDateTime(rowData.date)}`,
    },
    subtitle: {
      label: "نوع گردش",
      field: "type",
      render: ({ rowData }) => movementTypeLabel(rowData.type),
    },
    summary: [
      {
        label: "ورود",
        field: "quantityIn",
        render: ({ rowData }) => (
          <QuantityValue value={rowData.quantityIn} unit={unit} />
        ),
      },
      {
        label: "خروج",
        field: "quantityOut",
        render: ({ rowData }) => (
          <QuantityValue value={rowData.quantityOut} unit={unit} />
        ),
      },
      {
        label: "مانده",
        field: "balance",
        render: ({ rowData }) => formatQuantity(rowData.balance),
      },
      {
        label: "علت",
        field: "reason",
        render: ({ rowData }) => textOrDash(rowData.reason),
      },
      {
        label: "توضیحات",
        field: "description",
        render: ({ rowData }) => textOrDash(rowData.description),
      },
      {
        label: "فاکتور",
        field: "invoiceNumber",
        render: ({ rowData }) => textOrDash(rowData.invoiceNumber),
      },
    ],
  };

  return (
    <ResponsiveModal
      isOpen={isOpen}
      onOpenChange={handleOpenChange}
      modalName="accounting-inventory-kardex"
      // modalClassName="max-w-[1000px]"
    >
      <div className="gap-24x flex flex-col">
        <ModalHeader
          title={`کاردکس: ${productName}`}
          description="مشاهده کاردکس محصول"
          onOpenChange={handleOpenChange}
        />

        {isLoading ? (
          <div className="py-48x flex items-center justify-center">
            <Spinner />
          </div>
        ) : isError ? (
          <div className="gap-8x flex flex-col">
            <p role="alert">خطا در دریافت کاردکس کالا.</p>
            <Button onPress={() => refetch()}>تلاش مجدد</Button>
          </div>
        ) : (
          <TableResponsiveOffline
            columns={columns}
            data={movements}
            mobile={mobile}
            rowKey="id"
            variant="primary"
            className="min-w-0"
            emptyState={{ title: "گردشی برای این کالا ثبت نشده است" }}
          />
        )}
      </div>
    </ResponsiveModal>
  );
}
