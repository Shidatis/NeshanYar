"use client";

import { IconPen } from "icons";
import { useRef, useState } from "react";
import Button from "st/components/Button";
import Checkbox from "st/components/Form/Checkbox";
import TextInput from "st/components/Form/TextInput";
import {
  TableResponsive,
  type Column,
  type MobileCardConfig,
} from "st/components/Table";
import { cn } from "st/utils/utils";
import type { CategoryInterest } from "./catalog.types";

type Draft = {
  percentAdjustment?: string;
  includeWage?: boolean;
};

const isChanged = (row: CategoryInterest, draft: Draft | undefined) => {
  if (!draft) return false;
  const percentChanged =
    draft.percentAdjustment !== undefined &&
    Number(draft.percentAdjustment || 0) !== Number(row.percentAdjustment ?? 0);
  const includeWageChanged =
    draft.includeWage !== undefined && draft.includeWage !== row.includeWage;
  return percentChanged || includeWageChanged;
};

const PercentAdjustmentField = ({
  initialValue,
  onValueChange,
}: {
  initialValue: string;
  onValueChange: (value: string) => void;
}) => {
  const [value, setValue] = useState(initialValue);
  return (
    <div
      className="gap-8x flex w-full min-w-0 items-center"
      onKeyDown={(event) => event.stopPropagation()}
      onPointerDown={(event) => event.stopPropagation()}
    >
      <TextInput
        number
        hasSeparator={false}
        size="sm"
        value={value}
        onChange={(next) => {
          const valueNext = next ?? "";
          setValue(valueNext);
          onValueChange(valueNext);
        }}
        Left={<span className="body-base text-font-neutral shrink-0">%</span>}
        placeholder="0"
        aria-label="افزایش یا کاهش قیمت پیش‌فرض"
        className="min-w-0 flex-1"
      />
    </div>
  );
};

const IncludeWageField = ({
  initialValue,
  onValueChange,
}: {
  initialValue: boolean;
  onValueChange: (value: boolean) => void;
}) => {
  const [value, setValue] = useState(initialValue);
  return (
    <Checkbox
      label="لحاظ شود"
      value={value}
      onChange={(next) => {
        setValue(next);
        onValueChange(next);
      }}
    />
  );
};

type Props = {
  onEdit: (row: CategoryInterest) => void | Promise<unknown>;
};

const EditButton = ({
  row,
  iconOnly,
  getDraft,
  onEdit,
}: {
  row: CategoryInterest;
  iconOnly: boolean;
  getDraft: () => Draft | undefined;
  onEdit: (row: CategoryInterest) => void | Promise<unknown>;
}) => {
  const [isPending, setIsPending] = useState(false);

  return (
    <Button
      color="primary"
      variant={iconOnly ? "default" : "outlined"}
      size={iconOnly ? "sm" : "lg"}
      iconOnly={iconOnly}
      className={iconOnly ? "size-10" : "w-full"}
      aria-label="ویرایش دسته‌بندی"
      isPending={isPending}
      onPress={() => {
        if (isPending) return;
        const draft = getDraft();
        setIsPending(true);
        void Promise.resolve(
          onEdit({
            category: row.category,
            percentAdjustment:
              draft?.percentAdjustment !== undefined
                ? Number(draft.percentAdjustment || 0)
                : Number(row.percentAdjustment ?? 0),
            includeWage:
              draft?.includeWage !== undefined
                ? draft.includeWage
                : !!row.includeWage,
            changed: isChanged(row, draft),
          }),
        ).finally(() => setIsPending(false));
      }}
    >
      {iconOnly ? <IconPen width={16} height={16} /> : "ویرایش"}
    </Button>
  );
};

export default function CategoryInterestTable({ onEdit }: Props) {
  const draftsRef = useRef<Record<string, Draft>>({});

  const draftOf = (category: string) => draftsRef.current[category];

  const patchDraft = (category: string, patch: Partial<Draft>) => {
    draftsRef.current = {
      ...draftsRef.current,
      [category]: { ...draftsRef.current[category], ...patch },
    };
  };

  const editButton = (row: CategoryInterest, iconOnly: boolean) => (
    <EditButton
      row={row}
      iconOnly={iconOnly}
      getDraft={() => draftOf(row.category)}
      onEdit={onEdit}
    />
  );

  const percentInput = (row: CategoryInterest) => (
    <PercentAdjustmentField
      key={row.category}
      initialValue={
        draftOf(row.category)?.percentAdjustment ??
        (row.percentAdjustment != null ? String(row.percentAdjustment) : "")
      }
      onValueChange={(value) =>
        patchDraft(row.category, { percentAdjustment: value })
      }
    />
  );

  const wageInput = (row: CategoryInterest) => (
    <IncludeWageField
      initialValue={
        draftOf(row.category)?.includeWage ?? row.includeWage ?? false
      }
      onValueChange={(value) =>
        patchDraft(row.category, { includeWage: value })
      }
    />
  );

  const columns: Column<CategoryInterest>[] = [
    {
      field: "label",
      title: "عنوان",
      hasFullSize: true,
    },
    {
      field: "percentAdjustment",
      title: "افزایش/کاهش قیمت پیش فرض ( درصدی )",
      minWidth: 140,
      render: ({ rowData }) => percentInput(rowData),
    },
    {
      field: "includeWage",
      title: "دستمزد",
      render: ({ rowData }) => wageInput(rowData),
    },
    {
      field: "changed",
      title: "وضعیت",
      render: ({ rowData }) => {
        return (
          <span
            className={cn(
              "body-base",
              rowData.changed ? "text-font-accent" : "text-font-neutral",
            )}
          >
            {rowData.changed ? "تغییر کرده" : "بدون تغییر"}
          </span>
        );
      },
    },
    {
      field: "ac",
      title: "عملیات",
      width: 70,
      render: ({ rowData }) => editButton(rowData, true),
    },
  ];

  const mobile: MobileCardConfig<CategoryInterest> = {
    badge: (row) => {
      const changed = isChanged(row, draftOf(row.category));
      return (
        <div
          className={cn(
            "rounded-8r body-base px-12x py-8x w-full border text-center",
            changed
              ? "border-border-errorSubtle text-font-error bg-surface-errorSubtle"
              : "border-border-subtle text-font-default bg-surface-defaultWhite",
          )}
        >
          وضعیت: {changed ? "تغییر کرده" : "بدون تغییر"}
        </div>
      );
    },
    title: {
      field: "category",
    },
    summary: [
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
    footer: ({ rowData }) => (
      <div className="gap-8x flex w-full flex-col">
        {editButton(rowData, false)}
      </div>
    ),
  };

  return (
    <TableResponsive
      columns={columns}
      mobile={mobile}
      rowKey="category"
      title="دسته بندی ها"
      className="min-h-0 min-w-0 flex-1"
      showPagination={false}
    />
  );
}
