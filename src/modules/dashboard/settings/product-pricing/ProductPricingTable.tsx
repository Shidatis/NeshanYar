"use client";

import { IconTrashBin } from "icons";
import { useState } from "react";
import Button from "st/components/Button";
import Checkbox from "st/components/Form/Checkbox";
import TextInput from "st/components/Form/TextInput";
import {
  TableResponsive,
  type Column,
  type MobileCardConfig,
} from "st/components/Table";
import { formatNumber } from "st/utils/parser";
import { cn } from "st/utils/utils";
import type { CatalogProduct } from "./catalog.types";

type Draft = {
  newPrice?: string;
  percent?: string;
  includeWage?: boolean;
};

const toman = (value?: number) =>
  typeof value === "number" ? `${formatNumber(value, "en")} تومان` : "—";

const isChanged = (draft: Draft | undefined) => {
  if (!draft) return false;
  const price = Number(draft.newPrice || 0);
  const percent = Number(draft.percent || 0);
  return price !== 0 || percent !== 0 || !!draft.includeWage;
};

const StatusText = ({ changed }: { changed: boolean }) => (
  <span className={changed ? "text-font-error" : "text-font-default"}>
    {changed ? "تغییر کرده" : "بدون تغییر"}
  </span>
);

type Props = {
  onDelete: (row: CatalogProduct) => void;
};

export default function ProductPricingTable({ onDelete }: Props) {
  const [drafts, setDrafts] = useState<Record<string, Draft>>({});

  const draftOf = (id: string) => drafts[id];

  const patchDraft = (id: string, patch: Partial<Draft>) => {
    setDrafts((current) => ({
      ...current,
      [id]: { ...current[id], ...patch },
    }));
  };

  const deleteButton = (row: CatalogProduct, iconOnly: boolean) => (
    <Button
      color="error"
      variant={iconOnly ? "default" : "outlined"}
      size={iconOnly ? "sm" : "lg"}
      iconOnly={iconOnly}
      className={iconOnly ? "size-10" : "w-full"}
      aria-label="حذف محصول"
      onPress={() => onDelete(row)}
    >
      {iconOnly ? <IconTrashBin /> : "حذف محصول"}
    </Button>
  );

  const priceInput = (row: CatalogProduct) => (
    <TextInput
      number
      hasSeparator
      size="sm"
      value={draftOf(row.id)?.newPrice ?? ""}
      onChange={(value) => patchDraft(row.id, { newPrice: value })}
      placeholder="0"
      aria-label="قیمت جدید"
    />
  );

  const percentInput = (row: CatalogProduct) => (
    <TextInput
      number
      hasSeparator={false}
      size="sm"
      value={draftOf(row.id)?.percent ?? ""}
      onChange={(value) => patchDraft(row.id, { percent: value })}
      placeholder="0"
      aria-label="افزایش یا کاهش قیمت پیش‌فرض"
      Left={<span className="text-font-neutral">%</span>}
    />
  );

  const wageInput = (row: CatalogProduct, label = "لحاظ شود") => (
    <Checkbox
      label={label}
      value={!!draftOf(row.id)?.includeWage}
      onChange={(value) => patchDraft(row.id, { includeWage: value })}
    />
  );

  const columns: Column<CatalogProduct>[] = [
    {
      field: "name",
      title: "عنوان",
      hasFullSize: true,
      render: ({ rowData }) => (
        <span className="text-font-brand truncate" title={rowData.name}>
          {rowData.name || "—"}
        </span>
      ),
    },
    {
      field: "feeToman",
      title: "قیمت پیش‌فرض",
      render: ({ rowData }) => (
        <span className="text-font-brand whitespace-nowrap">
          {toman(rowData.feeToman)}
        </span>
      ),
    },
    {
      field: "newPrice",
      title: "قیمت جدید",
      minWidth: 140,
      render: ({ rowData }) => priceInput(rowData),
    },
    {
      field: "percent",
      title: "افزایش/کاهش قیمت پیش فرض (درصدی)",
      minWidth: 160,
      render: ({ rowData }) => percentInput(rowData),
    },
    {
      field: "includeWage",
      title: "دستمزد",
      minWidth: 140,
      render: ({ rowData }) => wageInput(rowData),
    },
    {
      field: "status",
      title: "وضعیت",
      render: ({ rowData }) => (
        <StatusText changed={isChanged(draftOf(rowData.id))} />
      ),
    },
    {
      field: "ac",
      title: "عملیات",
      width: 88,
      render: ({ rowData }) => deleteButton(rowData, true),
    },
  ];

  const mobile: MobileCardConfig<CatalogProduct> = {
    badge: (row) => (
      <div
        className={cn(
          "rounded-8r body-base px-12x py-8x w-full border text-center",
          isChanged(draftOf(row.id))
            ? "border-border-errorSubtle text-font-error bg-surface-errorSubtle"
            : "border-border-subtle text-font-default bg-surface-defaultWhite",
        )}
      >
        وضعیت: {isChanged(draftOf(row.id)) ? "تغییر کرده" : "بدون تغییر"}
      </div>
    ),
    title: {
      field: "name",
      render: ({ rowData }) => (
        <span className="text-font-brand">عنوان: {rowData.name || "—"}</span>
      ),
    },
    summary: [
      {
        label: "قیمت پیش‌فرض",
        field: "feeToman",
        cols: 2,
        render: ({ rowData }) => (
          <span className="text-font-brand">{toman(rowData.feeToman)}</span>
        ),
      },
      {
        type: "custom",
        cols: 2,
        render: ({ rowData }) => (
          <div className="gap-8x flex flex-col">
            <span className="body-base text-font-default">قیمت جدید</span>
            {priceInput(rowData)}
          </div>
        ),
      },
      {
        type: "custom",
        cols: 2,
        render: ({ rowData }) => (
          <div className="gap-8x flex flex-col">
            <span className="body-base text-font-default">
              افزایش/کاهش قیمت پیش فرض
            </span>
            {percentInput(rowData)}
          </div>
        ),
      },
      {
        type: "custom",
        cols: 2,
        render: ({ rowData }) => (
          <div className="flex items-center justify-between">
            <span className="body-base text-font-default">دستمزد</span>
            {wageInput(rowData)}
          </div>
        ),
      },
    ],
    footer: ({ rowData }) => deleteButton(rowData, false),
  };

  return (
    <TableResponsive
      columns={columns}
      mobile={mobile}
      title="محصولات"
      className="min-h-0 min-w-0 flex-1"
    />
  );
}
