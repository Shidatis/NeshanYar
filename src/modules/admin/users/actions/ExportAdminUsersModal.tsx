"use client";

import ModalFooter from "@/components/modals/ModalFooter";
import ModalHeader from "@/components/modals/ModalHeader";
import { useForm } from "react-hook-form";
import Checkbox from "st/components/Form/Checkbox";
import ComboboxById from "st/components/Form/Combobox/ComboboxById";
import RField from "st/components/Form/RField";
import RForm from "st/components/Form/RForm";
import { ResponsiveModal } from "st/components/Modal";
import { ModalRefType, useModalController } from "st/hooks/ModalRef";

const EXPORT_FORMATS = [{ id: "xlsx", label: "اکسل Xlsx." }] as const;

const EXPORT_COLUMNS = [
  { id: "fullName", label: "نام مشتری" },
  { id: "primaryPhone", label: "شماره موبایل" },
  { id: "workspace", label: "میزکار" },
  { id: "subscription", label: "اشتراک" },
  { id: "subscriptionStartAt", label: "تاریخ شروع اشتراک" },
  { id: "subscriptionEndAt", label: "تاریخ پایان اشتراک" },
  { id: "status", label: "وضعیت" },
] as const;

type ExportColumnId = (typeof EXPORT_COLUMNS)[number]["id"];

type FormValues = {
  format: string;
  columns: Record<ExportColumnId, boolean>;
};

const DEFAULT_VALUES: FormValues = {
  format: EXPORT_FORMATS[0].id,
  columns: Object.fromEntries(
    EXPORT_COLUMNS.map((column) => [column.id, false]),
  ) as Record<ExportColumnId, boolean>,
};

type Props = {
  ref: ModalRefType;
};

const ExportAdminUsersModal = ({ ref }: Props) => {
  const methods = useForm<FormValues>({ defaultValues: DEFAULT_VALUES });
  const { isOpen, close } = useModalController({
    ref,
    onOpen: () => methods.reset(DEFAULT_VALUES),
    onClose: () => methods.reset(DEFAULT_VALUES),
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
        onSubmit={() => close()}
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
          items={[...EXPORT_FORMATS]}
          hasClear={false}
          portal
        />

        <fieldset className="gap-16x flex flex-col">
          <legend className="body-Mbase mb-16x">ستون‌های خروجی</legend>
          <div className="gap-x-24x gap-y-16x grid grid-cols-2 sm:grid-cols-4">
            {EXPORT_COLUMNS.map((column) => (
              <RField
                key={column.id}
                name={`columns.${column.id}`}
                label={column.label}
                Component={Checkbox}
              />
            ))}
          </div>
        </fieldset>

        <ModalFooter
          onOpenChange={handleOpenChange}
          cancelButtonText="لغو و بازگشت"
          submitButtonText="دانلود لیست"
        />
      </RForm>
    </ResponsiveModal>
  );
};

export default ExportAdminUsersModal;
