"use client";

import ModalFooter from "@/components/modals/ModalFooter";
import ModalHeader from "@/components/modals/ModalHeader";
import { useForm } from "react-hook-form";
import Checkbox from "st/components/Form/Checkbox";
import ComboboxById from "st/components/Form/Combobox/ComboboxById";
import RField from "st/components/Form/RField";
import RForm from "st/components/Form/RForm";
import { useListContainer } from "st/components/ListContainer";
import { ResponsiveModal } from "st/components/Modal";
import { ModalRefType, useModalController } from "st/hooks/ModalRef";
import {
  ADMIN_USER_EXPORT_COLUMNS,
  ADMIN_USER_EXPORT_FORMATS,
  pickAdminUserExportFilters,
  type AdminUserExportColumn,
  type AdminUserExportValues,
  useAdminUsersExport,
} from "../useAdminUsersExport";

const DEFAULT_VALUES: AdminUserExportValues = {
  format: ADMIN_USER_EXPORT_FORMATS[0].id,
  columns: Object.fromEntries(
    ADMIN_USER_EXPORT_COLUMNS.map((column) => [column.id, false]),
  ) as Record<AdminUserExportColumn, boolean>,
};

const EXPORT_COLUMN_ROWS = [
  {
    id: "primary",
    className: "grid-cols-2 sm:grid-cols-4",
    columns: ADMIN_USER_EXPORT_COLUMNS.slice(0, 4),
  },
  {
    id: "dates",
    className: "grid-cols-2 sm:grid-cols-3",
    columns: ADMIN_USER_EXPORT_COLUMNS.slice(4),
  },
] as const;

type Props = {
  ref: ModalRefType;
};

const ExportAdminUsersModal = ({ ref }: Props) => {
  const { filters } = useListContainer();
  const methods = useForm<AdminUserExportValues>({
    defaultValues: DEFAULT_VALUES,
  });
  const { isOpen, close } = useModalController({
    ref,
    onOpen: () => methods.reset(DEFAULT_VALUES),
    onClose: () => methods.reset(DEFAULT_VALUES),
  });
  const { download, isDownloading } = useAdminUsersExport({
    onSuccess: close,
  });

  const handleOpenChange = (open: boolean) => {
    if (!open) close();
  };

  return (
    <ResponsiveModal
      isOpen={isOpen}
      onOpenChange={handleOpenChange}
      modalClassName="max-w-[600px]"
      modalName="دانلود لیست مشتریان"
    >
      <RForm
        methods={methods}
        onSubmit={(values) =>
          download(values, pickAdminUserExportFilters(filters))
        }
        className="gap-24x flex flex-col"
      >
        <ModalHeader
          title="دانلود لیست مشتریان"
          description="نوع خروجی و اطلاعاتی که می‌خواهید دریافت کنید را مشخص کنید."
          onOpenChange={handleOpenChange}
        />

        <RField
          name="format"
          label="فرمت خروجی"
          Component={ComboboxById}
          items={[...ADMIN_USER_EXPORT_FORMATS]}
          hasClear={false}
          portal
        />

        <fieldset className="gap-16x flex flex-col">
          <legend className="body-Mbase mb-16x">ستون‌های خروجی</legend>
          <div className="gap-16x flex flex-col">
            {EXPORT_COLUMN_ROWS.map((row) => (
              <div
                key={row.id}
                className={`gap-x-16x gap-y-16x grid ${row.className}`}
              >
                {row.columns.map((column) => (
                  <RField
                    key={column.id}
                    name={`columns.${column.id}`}
                    label={column.label}
                    Component={Checkbox}
                  />
                ))}
              </div>
            ))}
          </div>
        </fieldset>

        <ModalFooter
          onOpenChange={handleOpenChange}
          cancelButtonText="لغو و بازگشت"
          submitButtonText="دانلود لیست"
          isPending={isDownloading}
        />
      </RForm>
    </ResponsiveModal>
  );
};

export default ExportAdminUsersModal;
