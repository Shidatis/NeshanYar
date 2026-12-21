"use client";

import TableMenuAction from "@/components/TableMenuAction";
import type { ActionMenuItem } from "st/components/ActionMenu";
import Badge from "st/components/Badge";
import Button from "st/components/Button";
import {
  MobileConfigCard,
  TableResponsive,
  type Column,
  type MobileCardConfig,
} from "st/components/Table";
import { formatNumber } from "st/utils/parser";
import {
  INVENTORY_STATUS_META,
  getInventoryStatus,
  type AccountingInventoryItem,
  type InventoryStatus,
} from "./inventory.types";
import { useAccountingWrite } from "@/modules/dashboard/subscription/useAccountingWrite";
import { lockWriteActions } from "@/modules/dashboard/subscription/lockWriteActions";

const formatQuantity = (value?: number | null) =>
  value == null ? "—" : formatNumber(value, "en");

const StatusBadge = ({ status }: { status: InventoryStatus }) => {
  const meta = INVENTORY_STATUS_META[status];
  return (
    <Badge variant="filled" size="sm" color={meta.color}>
      {meta.label}
    </Badge>
  );
};

const stockLabel = (quantity?: number | null) =>
  quantity != null && quantity > 0 ? "موجود" : "ناموجود";

type Props = {
  onKardex: (item: AccountingInventoryItem) => void;
  onConsumption: (item: AccountingInventoryItem) => void;
  onAdjust: (item: AccountingInventoryItem) => void;
};

export default function AccountingInventoryTable({
  onKardex,
  onConsumption,
  onAdjust,
}: Props) {
  const canWrite = useAccountingWrite();
  const rowActions = (row: AccountingInventoryItem): ActionMenuItem[] =>
    lockWriteActions([
    {
      id: "adjust",
      label: "اصلاح موجودی",
      onAction: () => onAdjust(row),
    },
    {
      id: "consumption",
      label: "ثبت مصرف",
      onAction: () => onConsumption(row),
    },
  ], !canWrite, [], "accounting");

  const columns: Column<AccountingInventoryItem>[] = [
    {
      field: "code",
      title: "کد کالا",
      render: ({ rowData }) => (
        <span className="text-font-brand">{rowData.code || "—"}</span>
      ),
    },
    {
      field: "name",
      title: "نام کالا",
      hasFullSize: true,
      render: ({ rowData }) => (
        <span className="truncate" title={rowData.name}>
          {rowData.name || "—"}
        </span>
      ),
    },
    {
      field: "quantity",
      title: "موجودی فعلی",
      render: ({ rowData }) => formatQuantity(rowData.quantity),
    },
    {
      field: "unit",
      title: "واحد",
      render: ({ rowData }) => rowData.unit || "—",
    },
    {
      field: "isActive",
      title: "وضعیت",
      render: ({ rowData }) => (
        <StatusBadge status={getInventoryStatus(rowData.isActive)} />
      ),
    },
    {
      field: "ac",
      title: "عملیات",
      width: 220,
      render: ({ rowData }) => (
        <div className="gap-8x flex items-center">
          <Button
            variant="outlined"
            color="success"
            onPress={() => onKardex(rowData)}
          >
            کاردکس
          </Button>
          <TableMenuAction
            items={rowActions(rowData)}
            ariaLabel="عملیات کالا"
          />
        </div>
      ),
    },
  ];

  const mobile: MobileCardConfig<AccountingInventoryItem> = {
    badge: (row) => {
      const inStock = row.quantity != null && row.quantity > 0;
      return (
        <Badge
          variant="outlined"
          size="sm"
          color={inStock ? "success" : "error"}
          className="w-full justify-center"
        >
          {`وضعیت: ${stockLabel(row.quantity)}`}
        </Badge>
      );
    },
    title: {
      field: "name",
      render: ({ rowData }) => (
        <span className="text-font-brand">{rowData.name || "—"}</span>
      ),
    },
    subtitle: {
      label: "کد کالا",
      field: "code",
      render: ({ rowData }) => rowData.code || "—",
    },
    summary: [
      {
        label: "موجودی فعلی",
        field: "quantity",
        render: ({ rowData }) => formatQuantity(rowData.quantity),
      },
      {
        label: "واحد",
        field: "unit",
        render: ({ rowData }) => (
          <span className="text-font-brand">{rowData.unit || "—"}</span>
        ),
      },
    ],
    footer: ({ rowData }) => (
      <div className="gap-8x flex flex-col">
        <div className="gap-8x flex">
          {rowActions(rowData).map((action) => (
            <Button
              key={action.id}
              variant="outlined"
              color="ghost"
              className="w-full"
              onPress={action.onAction}
              isDisabled={action.isDisabled}
            planLocked={action.planLocked}
            planFeature={action.planFeature}
            >
              {action.label}
            </Button>
          ))}
        </div>
        <Button
          variant="outlined"
          color="success"
          className="w-full"
          onPress={() => onKardex(rowData)}
        >
          کاردکس
        </Button>
      </div>
    ),
  };

  return (
    <TableResponsive
      columns={columns}
      onRowClick={onKardex}
      MobileComponent={({ item, index }) => (
        <MobileConfigCard
          item={item}
          index={index}
          config={mobile}
          closeLabel="بستن"
        />
      )}
      className="min-h-0 min-w-0 flex-1"
      emptyState={{
        title: "هنوز کالایی در انبار ثبت نشده است",
        subtitle: "موجودی کالاها اینجا نمایش داده می‌شود.",
        description:
          "با ثبت خرید، موجودی افزایش می‌یابد و با فروش و مصرف از آن کم می‌شود.",
      }}
    />
  );
}
