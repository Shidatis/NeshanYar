"use client";

import TableMenuAction from "@/components/TableMenuAction";
import { IconTrashBin } from "icons";
import { useRef, useState } from "react";
import type { ActionMenuItem } from "st/components/ActionMenu";
import Badge from "st/components/Badge";
import Button from "st/components/Button";
import { ConfirmationModal, ConfirmationModalRef } from "st/components/Modal";
import {
  TableResponsive,
  type Column,
  type MobileCardConfig,
} from "st/components/Table";
import { GetApi, SendApi } from "st/constants/api";
import { useApiMutation } from "st/hooks/useApi";
import { formatNumber } from "st/utils/parser";
import {
  PRODUCT_STATUS_META,
  PRODUCT_TYPE_META,
  getProductStatus,
  getProductType,
  toFiniteNumber,
  type AccountingProduct,
  type ProductStatus,
  type ProductType,
} from "./products.types";
import { useAccountingWrite } from "@/modules/dashboard/subscription/useAccountingWrite";
import { lockWriteActions } from "@/modules/dashboard/subscription/lockWriteActions";

const formatPrice = (value?: number | string | null) => {
  const amount = toFiniteNumber(value);
  return amount == null ? "—" : `${formatNumber(amount / 10, "en")} تومان`;
};

const renderOpeningStock = (row: AccountingProduct) => {
  const stock = row.openingStock;
  if (!stock) return "—";
  const quantity = toFiniteNumber(stock.quantity);
  const unitCost = toFiniteNumber(stock.unitCost);
  const total =
    toFiniteNumber(stock.value) ??
    (quantity != null && unitCost != null ? quantity * unitCost : null);
  if (quantity == null && total == null) return "—";
  return (
    <div className="gap-8x flex flex-col">
      <span className="text-font-brand body-base">
        {quantity == null
          ? "—"
          : `${formatNumber(quantity, "en")} ${row.unit || ""}`.trim()}
      </span>
      <span className="body-base text-font-neutral">
        {total == null ? "—" : `${formatNumber(total, "en")} ریال`}
      </span>
    </div>
  );
};

const TypeBadge = ({
  type,
  fullWidth,
}: {
  type: ProductType;
  fullWidth?: boolean;
}) => {
  const meta = PRODUCT_TYPE_META[type];
  return (
    <Badge
      variant="outlined"
      size="sm"
      color={meta.color}
      className={fullWidth ? "w-full justify-center" : undefined}
    >
      {meta.label}
    </Badge>
  );
};

const StatusBadge = ({ status }: { status: ProductStatus }) => {
  const meta = PRODUCT_STATUS_META[status];
  return (
    <Badge variant="filled" size="sm" color={meta.color}>
      {meta.label}
    </Badge>
  );
};

type Props = {
  onEdit: (product: AccountingProduct) => void;
  onInitialInventory: (product: AccountingProduct) => void;
  onMoreDetails: (product: AccountingProduct) => void;
};

export default function AccountingProductsTable({
  onEdit,
  onInitialInventory,
  onMoreDetails,
}: Props) {
  const canWrite = useAccountingWrite();
  const deleteRef = useRef<ConfirmationModalRef>(null);
  const [productToDelete, setProductToDelete] =
    useState<AccountingProduct | null>(null);

  const { mutate: deleteProduct, isPending: isDeleting } = useApiMutation({
    url: SendApi.deleteAccountingProduct(""),
    method: "DELETE",
    invalidateQueries: [GetApi.accountingProducts.key],
    onSuccess: () => {
      setProductToDelete(null);
      deleteRef.current?.close();
    },
    successMessage: "حذف با موفقیت انجام گرفت",
  });

  const handleDelete = (row: AccountingProduct) => {
    setProductToDelete(row);
    deleteRef.current?.open();
  };

  const handleConfirmDelete = () => {
    if (!productToDelete) return;
    deleteProduct(
      undefined,
      SendApi.deleteAccountingProduct(productToDelete.id),
    );
  };

  const rowActions = (row: AccountingProduct): ActionMenuItem[] =>
    lockWriteActions([
    {
      id: "edit",
      label: "ویرایش",
      onAction: () => onEdit(row),
    },
    ...(!row.isService
      ? [
          {
            id: "initial-inventory",
            label: "ثبت موجودی اولیه",
            onAction: () => onInitialInventory(row),
          } satisfies ActionMenuItem,
        ]
      : []),
    {
      id: "more-details",
      label: "جزئیات بیشتر",
      onAction: () => onMoreDetails(row),
    },
    {
      id: "delete",
      label: "حذف",
      tone: "danger",
      icon: IconTrashBin,
      onAction: () => handleDelete(row),
    },
  ], !canWrite, ["more-details"], "accounting");

  const columns: Column<AccountingProduct>[] = [
    {
      field: "code",
      title: "کد",
      render: ({ rowData }) => (
        <span className="text-font-brand">{rowData.code}</span>
      ),
    },
    {
      field: "name",
      title: "نام کالا یا خدمت",
      hasFullSize: true,
      render: ({ rowData }) => (
        <span className="truncate" title={rowData.name}>
          {rowData.name || "—"}
        </span>
      ),
    },
    {
      field: "isService",
      title: "نوع",
      render: ({ rowData }) => (
        <TypeBadge type={getProductType(rowData.isService)} />
      ),
    },
    {
      field: "unit",
      title: "واحد",
      render: ({ rowData }) => rowData.unit || "—",
    },
    {
      field: "defaultSalePrice",
      title: "قیمت فروش پیش‌فرض",
      render: ({ rowData }) => formatPrice(rowData.defaultSalePrice),
    },
    {
      field: "createdAt",
      title: "تاریخ ثبت",
      hasDateFormatter: true,
      maxWidth: 120,
      responsive: { hideBelow: "lg" },
    },
    {
      field: "updatedAt",
      title: "تاریخ ویرایش",
      maxWidth: 120,
      responsive: { hideBelow: "lg" },
      hasDateFormatter: true,
    },
    {
      field: "openingStock",
      title: "موجودی اولیه",
      render: ({ rowData }) => renderOpeningStock(rowData),
    },
    {
      field: "isActive",
      title: "وضعیت",
      render: ({ rowData }) => (
        <StatusBadge status={getProductStatus(rowData.isActive)} />
      ),
    },
    {
      field: "updatedByName",
      title: "آخرین تغییر توسط",
      responsive: { hideBelow: "lg" },
      render: ({ rowData }) => rowData.updatedByName || "—",
    },
    {
      field: "ac",
      title: "عملیات",
      width: 120,
      hasFullSize: true,
      render: ({ rowData }) => (
        <TableMenuAction
          items={rowActions(rowData)}
          ariaLabel="عملیات کالا یا خدمت"
        />
      ),
    },
  ];

  const mobileActions = (row: AccountingProduct) =>
    rowActions(row).filter((action) => action.id !== "more-details");

  const mobile: MobileCardConfig<AccountingProduct> = {
    badge: (row) => {
      const type = getProductType(row.isService);
      return (
        <Badge
          variant="outlined"
          size="sm"
          color={PRODUCT_TYPE_META[type].color}
          className="w-full justify-center"
        >
          {`نوع: ${PRODUCT_TYPE_META[type].label}`}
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
      label: "کد",
      field: "code",
      render: ({ rowData }) => rowData.code || "—",
    },
    summary: [
      {
        label: "واحد",
        field: "unit",
      },
      {
        label: "قیمت فروش پیش‌فرض",
        field: "defaultSalePrice",
        render: ({ rowData }) => formatPrice(rowData.defaultSalePrice),
      },
      {
        type: "divider",
      },
      {
        field: "createdAt",
        label: "تاریخ ثبت",
        hasDateFormatter: true,
      },
      {
        field: "updatedAt",
        label: "تاریخ ویرایش",
        hasDateFormatter: true,
      },
      {
        field: "isActive",
        label: "وضعیت",
        render: ({ rowData }) => (
          <StatusBadge status={getProductStatus(rowData.isActive)} />
        ),
      },
      {
        field: "updatedByName",
        label: "آخرین تغییر توسط",
      },
      {
        field: "openingStock",
        label: "موجودی اولیه",
        render: ({ rowData }) => renderOpeningStock(rowData),
      },
    ],
    footer: ({ rowData }) => (
      <div className="gap-4x flex flex-col">
        {mobileActions(rowData).map((action) => (
          <Button
            key={action.id}
            variant={action.tone === "danger" ? "default" : "outlined"}
            color={action.tone === "danger" ? "error" : "ghost"}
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
    ),
  };

  return (
    <>
      <TableResponsive
        columns={columns}
        mobile={mobile}
        onRowClick={onEdit}
        className="min-h-0 min-w-0 flex-1"
        emptyState={{
          title: "هنوز کالا یا خدمتی ثبت نشده است",
          subtitle: "اقلام خرید و فروش اینجا نمایش داده می‌شوند.",
          description:
            "با افزودن اولین کالا یا خدمت می‌توانید فاکتورها و موجودی را دقیق‌تر مدیریت کنید.",
        }}
      />
      <ConfirmationModal
        ref={deleteRef}
        title={`شما در حال حذف «${productToDelete?.name ?? ""}» هستید.`}
        description="در صورت تایید، این کالا یا خدمت حذف می‌شود و قابل بازگشت نیست."
        confirmButtonText="تایید حذف"
        isSubmiting={isDeleting}
        handleSubmit={handleConfirmDelete}
      />
    </>
  );
}
