"use client";

import { useForm, useWatch } from "react-hook-form";
import ModalHeader from "@/components/modals/ModalHeader";
import ModalFooter from "@/components/modals/ModalFooter";
import RForm from "st/components/Form/RForm";
import RField from "st/components/Form/RField";
import TextInput from "st/components/Form/TextInput";
import Checkbox from "st/components/Form/Checkbox";
import { ResponsiveModal } from "st/components/Modal";
import { useModalController, type ModalRefType } from "st/hooks/ModalRef";
import { cn } from "st/utils/utils";
import {
  DEFAULT_TABLE_OPTIONS,
  MAX_TABLE_COLUMNS,
  MAX_TABLE_ROWS,
} from "./table.constants";
import { TABLE_THEMES, type TableThemeId } from "./table.themes";
import { createTableHtml, validDimension } from "./table.utils";
import type { TableOptions } from "./types";
import styles from "./table.module.css";

interface Props {
  ref: ModalRefType;
  onCreate: (options: TableOptions) => void;
  onCancel: () => void;
}

export default function RteTableModal({ ref, onCreate, onCancel }: Props) {
  const { isOpen, close } = useModalController({ ref });
  const onOpenChange = (open: boolean) => {
    if (!open) {
      close();
      onCancel();
    }
  };
  return (
    <ResponsiveModal
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      modalName="ایجاد جدول"
      desktopModalClassName="w-full max-w-[720px]"
    >
      <div
        className="gap-16x flex flex-col"
        onSubmit={(event) => event.stopPropagation()}
      >
        <ModalHeader title="ایجاد جدول" onOpenChange={onOpenChange} />
        {isOpen && (
          <TableForm
            onOpenChange={onOpenChange}
            onCreate={(options) => {
              close();
              onCreate(options);
            }}
          />
        )}
      </div>
    </ResponsiveModal>
  );
}

function ThemePreview({ theme }: { theme: TableThemeId }) {
  const html = createTableHtml(
    {
      rows: 3,
      columns: 3,
      header: theme !== "custom",
      equalColumns: true,
      theme,
    },
    "ـ",
  );
  return (
    <div
      className={cn("rte-table-preview", styles.themePreview)}
      aria-hidden
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

function TableForm({
  onCreate,
  onOpenChange,
}: {
  onCreate: Props["onCreate"];
  onOpenChange: (open: boolean) => void;
}) {
  const methods = useForm({
    defaultValues: {
      rows: String(DEFAULT_TABLE_OPTIONS.rows),
      columns: String(DEFAULT_TABLE_OPTIONS.columns),
      header: DEFAULT_TABLE_OPTIONS.header,
      equalColumns: DEFAULT_TABLE_OPTIONS.equalColumns,
      theme: DEFAULT_TABLE_OPTIONS.theme ?? "soft",
    },
  });
  const values = useWatch({ control: methods.control });
  const theme = (values.theme ?? "custom") as TableThemeId;
  const valid =
    validDimension(values.rows, MAX_TABLE_ROWS) &&
    validDimension(values.columns, MAX_TABLE_COLUMNS);
  const options: TableOptions = {
    rows: Number(values.rows),
    columns: Number(values.columns),
    header: !!values.header,
    equalColumns: !!values.equalColumns,
    theme,
  };
  const selectTheme = (next: TableThemeId) => {
    methods.setValue("theme", next, { shouldDirty: true });
    const meta = TABLE_THEMES.find((item) => item.id === next);
    if (meta?.prefersHeader) methods.setValue("header", true);
  };
  return (
    <RForm
      methods={methods}
      className="gap-16x flex flex-col"
      onSubmit={(data) =>
        onCreate({
          ...data,
          rows: Number(data.rows),
          columns: Number(data.columns),
          theme: data.theme as TableThemeId,
        })
      }
    >
      <div className="gap-8x flex flex-col">
        <p className="body-base text-font-default">تم جدول</p>
        <p className="body-xs text-font-neutral">
          یک تم انتخاب کنید؛ بعد از ایجاد هم می‌توانید رنگ، تراز و تم را عوض
          کنید. گزینه «دلخواه» بدون تم آماده است.
        </p>
        <div className={styles.themeGrid} role="listbox" aria-label="تم جدول">
          {TABLE_THEMES.map((item) => {
            const selected = theme === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="option"
                aria-selected={selected}
                className={cn(styles.themeCard, selected && styles.themeCardSelected)}
                onClick={() => selectTheme(item.id)}
              >
                <ThemePreview theme={item.id} />
                <span className="heading-b6">{item.label}</span>
                <span className="body-xs text-font-neutral">{item.description}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="gap-16x grid grid-cols-2">
        <RField
          name="rows"
          label="تعداد سطرها"
          Component={TextInput}
          type="number"
          min={1}
          max={MAX_TABLE_ROWS}
          step={1}
          validate={(value: unknown) =>
            validDimension(value, MAX_TABLE_ROWS)
              ? undefined
              : `عدد صحیح بین 1 و ${MAX_TABLE_ROWS} وارد کنید.`
          }
        />
        <RField
          name="columns"
          label="تعداد ستون‌ها"
          Component={TextInput}
          type="number"
          min={1}
          max={MAX_TABLE_COLUMNS}
          step={1}
          validate={(value: unknown) =>
            validDimension(value, MAX_TABLE_COLUMNS)
              ? undefined
              : `عدد صحیح بین 1 و ${MAX_TABLE_COLUMNS} وارد کنید.`
          }
        />
      </div>
      <RField
        name="header"
        label="سطر اول، عنوان جدول باشد"
        Component={Checkbox}
      />
      <RField
        name="equalColumns"
        label="عرض ستون‌ها یکسان باشد"
        Component={Checkbox}
      />
      <div
        className={cn("rte-table-preview", styles.preview)}
        aria-label="پیش‌نمایش ساختار جدول"
      >
        {valid ? (
          <div dangerouslySetInnerHTML={{ __html: createTableHtml(options) }} />
        ) : (
          <p>تعداد معتبر سطر و ستون را وارد کنید.</p>
        )}
      </div>
      <ModalFooter
        onOpenChange={onOpenChange}
        submitButtonText="ایجاد جدول"
        cancelButtonText="انصراف"
      />
    </RForm>
  );
}
