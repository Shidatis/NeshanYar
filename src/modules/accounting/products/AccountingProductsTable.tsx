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
import { toJalali } from "st/utils/utils";
import {
  PRODUCT_STATUS_META,
  PRODUCT_TYPE_META,
  type AccountingProduct,
  type ProductStatus,
  type ProductType,
} from "./products.types";

const formatDate = (value?: string | null) => (value ? toJalali(value) : "—");

const formatPrice = (value?: number | null) =>
  value == null ? "—" : `${formatNumber(value, "en")} تومان`;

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
  const deleteRef = useRef<ConfirmationModalRef>(null);
  const [productToDelete, setProductToDelete] =
    useState<AccountingProduct | null>(null);

  const { mutate: deleteProduct, isPending: isDeleting } = useApiMutation({
    url: SendApi.deleteAccountingProduct(""),
    method: "DELETE",
    invalidateQueries: [
      GetApi.accountingProducts.key,
      GetApi.accountingProductsSummary.key,
    ],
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

  const rowActions = (row: AccountingProduct): ActionMenuItem[] => [
    {
      id: "edit",
      label: "ویرایش",
      onAction: () => onEdit(row),
    },
    {
      id: "initial-inventory",
      label: "ثبت موجودی اولیه",
      onAction: () => onInitialInventory(row),
    },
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
  ];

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
      field: "type",
      title: "نوع",
      render: ({ rowData }) => <TypeBadge type={rowData.type} />,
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
      render: ({ rowData }) => formatDate(rowData.updatedAt),
    },
    {
      field: "status",
      title: "وضعیت",
      render: ({ rowData }) => <StatusBadge status={rowData.status} />,
    },
    {
      field: "lastChangedBy",
      title: "آخرین تغییر توسط",
      responsive: { hideBelow: "lg" },
      render: ({ rowData }) => rowData.lastChangedBy || "—",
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

  const mobile: MobileCardConfig<AccountingProduct> = {
    badge: (row) => (
      <Badge
        variant="outlined"
        size="sm"
        color={PRODUCT_TYPE_META[row.type].color}
        className="w-full justify-center"
      >
        {`نوع: ${PRODUCT_TYPE_META[row.type].label}`}
      </Badge>
    ),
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
      { label: "واحد", field: "unit" },
      {
        label: "قیمت فروش پیش‌فرض",
        field: "defaultSalePrice",
        render: ({ rowData }) => formatPrice(rowData.defaultSalePrice),
      },
    ],
    expanded: [
      {
        label: "تاریخ ثبت",
        field: "createdAt",
        hasDateFormatter: true,
      },
      {
        label: "تاریخ ویرایش",
        field: "updatedAt",
        render: ({ rowData }) => formatDate(rowData.updatedAt),
      },
      {
        label: "وضعیت",
        field: "status",
        render: ({ rowData }) => <StatusBadge status={rowData.status} />,
      },
      {
        label: "آخرین تغییر توسط",
        field: "lastChangedBy",
        render: ({ rowData }) => rowData.lastChangedBy || "—",
      },
    ],
    footer: ({ rowData }) => (
      <div className="gap-4x flex flex-col">
        {rowActions(rowData).map((action) => (
          <Button
            key={action.id}
            variant={action.tone === "danger" ? "default" : "outlined"}
            color={action.tone === "danger" ? "error" : "ghost"}
            className="w-full"
            onPress={action.onAction}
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
