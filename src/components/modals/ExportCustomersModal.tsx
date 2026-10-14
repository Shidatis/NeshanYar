"use client";

import { IconInfoCircle } from "icons";
import { useForm } from "react-hook-form";
import Button from "st/components/Button";
import Checkbox from "st/components/Form/Checkbox";
import ComboboxById from "st/components/Form/Combobox/ComboboxById";
import RField from "st/components/Form/RField";
import RForm from "st/components/Form/RForm";
import { ResponsiveModal } from "st/components/Modal";
import { ModalRefType, useModalController } from "st/hooks/ModalRef";
import {
  CUSTOMER_EXPORT_AUDIENCES,
  CUSTOMER_EXPORT_COLUMNS,
  CUSTOMER_EXPORT_FORMATS,
  type CustomerExportColumn,
  type CustomerExportValues,
  useExportCustomers,
} from "@/modules/dashboard/customers/useCustomerExport";
import ModalHeader from "./ModalHeader";

const defaultValues = (): CustomerExportValues => ({
  audience: CUSTOMER_EXPORT_AUDIENCES[0].id as string,
  format: CUSTOMER_EXPORT_FORMATS[0].id as string,
  columns: Object.fromEntries(
    CUSTOMER_EXPORT_COLUMNS.map((c) => [c.id, false]),
  ) as Record<CustomerExportColumn, boolean>,
});

const ExportCustomersModal = ({ ref }: { ref: ModalRefType }) => {
  const methods = useForm<CustomerExportValues>({
    defaultValues: defaultValues(),
  });
  const { isOpen, setIsOpen } = useModalController({
    ref,
    onOpen: () => methods.reset(defaultValues()),
  });
  const { download, isDownloading } = useExportCustomers({
    onSuccess: () => setIsOpen(false),
  });

  return (
    <ResponsiveModal
      isOpen={isOpen}
      onOpenChange={setIsOpen}
      modalName="export-customers"
      desktopModalClassName="w-[500px]"
    >
      <RForm
        methods={methods}
        onSubmit={download}
        className="gap-24x flex flex-col"
      >
        <ModalHeader
          title="دانلود لیست مشتریان"
          description="نوع خروجی و اطلاعاتی که می‌خواهید دریافت کنید را مشخص کنید."
          onOpenChange={setIsOpen}
        />

        <RField
          name="audience"
          label="مخاطبان"
          Component={ComboboxById}
          items={CUSTOMER_EXPORT_AUDIENCES}
          hasClear={false}
          portal
        />
        <RField
          name="format"
          label="فرمت خروجی"
          Component={ComboboxById}
          items={CUSTOMER_EXPORT_FORMATS}
          hasClear={false}
          portal
        />

        <fieldset className="gap-16x flex flex-col">
          <legend className="body-Mbase mb-16x">ستون‌های خروجی</legend>
          <div className="gap-x-24x gap-y-16x flex flex-wrap">
            {CUSTOMER_EXPORT_COLUMNS.map((column) => (
              <RField
                key={column.id}
                name={`columns.${column.id}`}
                label={column.label}
                Component={Checkbox}
              />
            ))}
          </div>
        </fieldset>

        {/* <p className="bg-surface-accentSubtle text-font-accent body-base rounded-8r p-12x gap-8x flex items-start leading-7">
          <IconInfoCircle className="mt-4x shrink-0" />
          <span>
            نکته: پیامک برای مشتریانی که شماره موبایل معتبر ندارند ارسال
            نمی‌شود.
          </span>
        </p> */}

        <div className="pt-12x gap-16x border-border-subtle flex flex-col-reverse border-t border-dashed sm:flex-row">
          <Button
            type="button"
            color="ghost"
            size="lg"
            className="w-full"
            onPress={() => setIsOpen(false)}
          >
            لغو و بازگشت
          </Button>
          <Button
            type="submit"
            size="lg"
            className="w-full"
            isPending={isDownloading}
          >
            دانلود لیست
          </Button>
        </div>
      </RForm>
    </ResponsiveModal>
  );
};

export default ExportCustomersModal;
