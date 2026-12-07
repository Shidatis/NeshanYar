"use client";

import { IconPen, IconTrashBin } from "icons";
import { useRef, useState } from "react";
import Button from "st/components/Button";
import TextInput from "st/components/Form/TextInput";
import {
  TableResponsive,
  type Column,
  type MobileCardConfig,
} from "st/components/Table";
import { cn } from "st/utils/utils";
import type { CatalogProduct } from "./catalog.types";

type Draft = {
  name?: string;
  feeToman?: string;
  newPrice?: string;
  percent?: string;
  includeWage?: boolean;
};

const isChanged = (row: CatalogProduct, draft: Draft | undefined) => {
  if (!draft) return false;
  const nameChanged =
    draft.name !== undefined && draft.name !== (row.name ?? "");
  const feeChanged =
    draft.feeToman !== undefined &&
    Number(draft.feeToman || 0) !== Number(row.feeToman ?? 0);
  const price = Number(draft.newPrice || 0);
  const percent = Number(draft.percent || 0);
  return (
    nameChanged ||
    feeChanged ||
    price !== 0 ||
    percent !== 0 ||
    !!draft.includeWage
  );
};

/** Local state so typing does not rebuild the whole React Aria table body. */
const NameField = ({
  initialValue,
  onValueChange,
}: {
  initialValue: string;
  onValueChange: (value: string) => void;
}) => {
  const [value, setValue] = useState(initialValue);
  return (
    <TextInput
      size="sm"
      value={value}
      onChange={(next) => {
        const valueNext = next ?? "";
        setValue(valueNext);
        onValueChange(valueNext);
      }}
      placeholder="عنوان محصول"
      aria-label="عنوان"
    />
  );
};

const FeeField = ({
  initialValue,
  onValueChange,
}: {
  initialValue: string;
  onValueChange: (value: string) => void;
}) => {
  const [value, setValue] = useState(initialValue);
  return (
    <TextInput
      number
      hasSeparator
      size="sm"
      value={value}
      onChange={(next) => {
        const valueNext = next ?? "";
        setValue(valueNext);
        onValueChange(valueNext);
      }}
      Left={<span className="body-base text-font-neutral shrink-0">تومان</span>}

      placeholder="0"
      aria-label="قیمت"
    />
  );
};

type Props = {
  onDelete: (row: CatalogProduct) => void;
  onEdit: (row: CatalogProduct) => void | Promise<unknown>;
};

const EditButton = ({
  row,
  iconOnly,
  getDraft,
  onEdit,
}: {
  row: CatalogProduct;
  iconOnly: boolean;
  getDraft: () => Draft | undefined;
  onEdit: (row: CatalogProduct) => void | Promise<unknown>;
}) => {
  const [isPending, setIsPending] = useState(false);

  return (
    <Button
      color="primary"
      variant={iconOnly ? "default" : "outlined"}
      size={iconOnly ? "sm" : "lg"}
      iconOnly={iconOnly}
      className={iconOnly ? "size-10" : "w-full"}
      aria-label="ویرایش محصول"
      isPending={isPending}
      onPress={() => {
        if (isPending) return;
        const draft = getDraft();
        setIsPending(true);
        void Promise.resolve(
          onEdit({
            ...row,
            name: draft?.name ?? row.name,
            feeToman:
              draft?.feeToman !== undefined
                ? Number(draft.feeToman || 0)
                : row.feeToman,
          }),
        ).finally(() => setIsPending(false));
      }}
    >
      {iconOnly ? <IconPen width={16} height={16} /> : "ویرایش"}
    </Button>
  );
};

export default function ProductPricingTable({ onDelete, onEdit }: Props) {
  const draftsRef = useRef<Record<string, Draft>>({});

  const draftOf = (id: string) => draftsRef.current[id];

  const patchDraft = (id: string, patch: Partial<Draft>) => {
    draftsRef.current = {
      ...draftsRef.current,
      [id]: { ...draftsRef.current[id], ...patch },
    };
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
      {iconOnly ? <IconTrashBin width={16} height={16} /> : "حذف محصول"}
    </Button>
  );
  const editButton = (row: CatalogProduct, iconOnly: boolean) => (
    <EditButton
      row={row}
      iconOnly={iconOnly}
      getDraft={() => draftOf(row.id)}
      onEdit={onEdit}
    />
  );

  const nameInput = (row: CatalogProduct) => (
    <NameField
      initialValue={draftOf(row.id)?.name ?? row.name ?? ""}
      onValueChange={(value) => patchDraft(row.id, { name: value })}
    />
  );

  const feeInput = (row: CatalogProduct) => (
    <FeeField
      initialValue={
        draftOf(row.id)?.feeToman ??
        (typeof row.feeToman === "number" ? String(row.feeToman) : "")
      }
      onValueChange={(value) => patchDraft(row.id, { feeToman: value })}
    />
  );

  const columns: Column<CatalogProduct>[] = [
    {
      field: "name",
      title: "عنوان",
      hasFullSize: true,
      minWidth: 180,
      render: ({ rowData }) => nameInput(rowData),
      className: "!text-center",
    },
    {
      field: "feeToman",
      title: "قیمت",
      minWidth: 140,
      render: ({ rowData }) => feeInput(rowData),
    },
    {
      field: "status",
      title: "وضعیت",
    },
    {
      field: "ac",
      title: "عملیات",
      width: 140,
      render: ({ rowData }) => (
        <div className="gap-8x flex items-center">
          {editButton(rowData, true)}
          {deleteButton(rowData, true)}
        </div>
      ),
    },
  ];

  const mobile: MobileCardConfig<CatalogProduct> = {
    badge: (row) => (
      <div
        className={cn(
          "rounded-8r body-base px-12x py-8x w-full border text-center",
          isChanged(row, draftOf(row.id))
            ? "border-border-errorSubtle text-font-error bg-surface-errorSubtle"
            : "border-border-subtle text-font-default bg-surface-defaultWhite",
        )}
      >
        وضعیت: {isChanged(row, draftOf(row.id)) ? "تغییر کرده" : "بدون تغییر"}
      </div>
    ),
    title: {
      field: "name",
      render: ({ rowData }) => (
        <div className="gap-8x flex flex-col">
          <span className="body-base text-font-default">عنوان</span>
          {nameInput(rowData)}
        </div>
      ),
    },
    summary: [
      {
        type: "custom",
        cols: 2,
        render: ({ rowData }) => (
          <div className="gap-8x flex flex-col">
            <span className="body-base text-font-default">قیمت</span>
            {feeInput(rowData)}
          </div>
        ),
      },
    ],
    footer: ({ rowData }) => (
      <div className="gap-8x flex w-full flex-col">
        {editButton(rowData, false)}
        {deleteButton(rowData, false)}
      </div>
    ),
  };

  return (
    <TableResponsive
      columns={columns}
      mobile={mobile}
      title="محصولات"
      className="min-h-0 min-w-0 flex-1"
      showPagination={false}
    />
  );
}
