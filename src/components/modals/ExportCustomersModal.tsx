"use client";

import { useForm, useWatch } from "react-hook-form";
import Button from "st/components/Button";
import Checkbox from "st/components/Form/Checkbox";
import ComboboxById from "st/components/Form/Combobox/ComboboxById";
import RField from "st/components/Form/RField";
import RForm from "st/components/Form/RForm";
import { useListContainer } from "st/components/ListContainer";
import { ResponsiveModal } from "st/components/Modal";
import { ModalRefType, useModalController } from "st/hooks/ModalRef";
import {
  CUSTOMER_EXPORT_AUDIENCES,
  CUSTOMER_EXPORT_COLUMNS,
  CUSTOMER_EXPORT_FORMATS,
  isCustomerExportAudience,
  type CustomerExportAudience,
  type CustomerExportColumn,
  type CustomerExportValues,
  useExportCustomers,
} from "@/modules/dashboard/customers/useCustomerExport";
import ModalHeader from "./ModalHeader";
import { usePlanAccess } from "@/modules/dashboard/subscription/usePlanAccess";
import { useNotifyPlanLock } from "@/modules/dashboard/subscription/planLockNotice";

const defaultValues = (
  audience: CustomerExportAudience,
): CustomerExportValues => ({
  audience,
  format: CUSTOMER_EXPORT_FORMATS[0].id,
  columns: Object.fromEntries(
    CUSTOMER_EXPORT_COLUMNS.map((c) => [c.id, false]),
  ) as Record<CustomerExportColumn, boolean>,
});

const ExportCustomersModal = ({ ref }: { ref: ModalRefType }) => {
  const { canOperate } = usePlanAccess();
  const canWriteCrm = canOperate("crm");
  const notifyPlanLock = useNotifyPlanLock();
  const { filters } = useListContainer();
  const activeAudience = isCustomerExportAudience(filters.tab)
    ? filters.tab
    : "all";

  const methods = useForm<CustomerExportValues>({
    defaultValues: defaultValues(activeAudience),
  });
  const { isOpen, setIsOpen } = useModalController({
    ref,
    onOpen: () => methods.reset(defaultValues(activeAudience)),
  });
  const columns = useWatch({ control: methods.control, name: "columns" });
  const hasColumns = Object.values(columns ?? {}).some(Boolean);
  const allColumns = CUSTOMER_EXPORT_COLUMNS.every((c) => columns?.[c.id]);
  const toggleAllColumns = (checked: boolean) =>
    methods.setValue(
      "columns",
      Object.fromEntries(
        CUSTOMER_EXPORT_COLUMNS.map((c) => [c.id, checked]),
      ) as Record<CustomerExportColumn, boolean>,
      { shouldDirty: true },
    );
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
        onSubmit={(values) => {
          if (!canWriteCrm) {
            notifyPlanLock?.("crm");
            return;
          }
          download(values);
        }}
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
          <Checkbox
            label="همه"
            value={allColumns}
            onChange={toggleAllColumns}
          />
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
            planLocked={!canWriteCrm} planFeature="crm" isDisabled={canWriteCrm && (!hasColumns)}
          >
            دانلود لیست
          </Button>
        </div>
      </RForm>
    </ResponsiveModal>
  );
};

export default ExportCustomersModal;
