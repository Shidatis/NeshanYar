"use client";

import AddCustomerModal from "@/components/modals/AddCustomerModal";
import ModalFooter from "@/components/modals/ModalFooter";
import ModalHeader from "@/components/modals/ModalHeader";
import { IconUserPlus } from "icons";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import Combobox, {
  type ComboOption,
} from "st/components/Form/Combobox/Combobox";
import ComboboxData from "st/components/Form/ComboboxData";
import RField from "st/components/Form/RField";
import RForm from "st/components/Form/RForm";
import { ResponsiveModal } from "st/components/Modal";
import { GetApi } from "st/constants/api";
import { AllTab } from "st/constants/tabular";
import { validators } from "st/constants/validators";
import {
  useModalController,
  useModalRef,
  type ModalRefType,
} from "st/hooks/ModalRef";
import { usePlanAccess } from "@/modules/dashboard/subscription/usePlanAccess";

type SelectLoanCustomerForm = {
  customer: ComboOption | null;
};

const DEFAULT_VALUES: SelectLoanCustomerForm = {
  customer: null,
};

const SelectLoanCustomerModal = ({ ref }: { ref: ModalRefType }) => {
  const router = useRouter();
  const { canOperate } = usePlanAccess();
  const canWriteLoans = canOperate("loans");
  const addCustomerRef = useModalRef();
  const methods = useForm<SelectLoanCustomerForm>({
    defaultValues: DEFAULT_VALUES,
  });

  const { isOpen, setIsOpen } = useModalController({
    ref,
    onOpen: () => methods.reset(DEFAULT_VALUES),
  });

  const handleOpenChange = (open: boolean) => {
    if (!open) setIsOpen(false);
  };

  const handleSubmit = (values: SelectLoanCustomerForm) => {
    const customerId = values.customer?.id;
    if (customerId == null) return;

    handleOpenChange(false);
    router.push(
      `${AllTab.loans.link}/new?${new URLSearchParams({
        customerId: String(customerId),
      })}`,
    );
  };

  return (
    <>
      <ResponsiveModal
        isOpen={isOpen}
        onOpenChange={handleOpenChange}
        modalName="select-loan-customer"
        desktopModalClassName="w-full max-w-[600px]"
      >
        <RForm
          methods={methods}
          onSubmit={handleSubmit}
          className="gap-24x flex flex-col"
        >
          <ModalHeader
            title="اعطای وام جدید"
            description="مشتری مورد نظر را انتخاب کنید تا پرونده وام برای او شروع شود."
            onOpenChange={handleOpenChange}
          />

          <ComboboxData
            url={GetApi.customers.url}
            queryKey={GetApi.customers.key}
            datakey="data.items"
            label="fullName"
            hasPagination
            searchKey="name"
          >
            <RField
              name="customer"
              label="انتخاب مشتری"
              Component={Combobox}
              placeholder="مشتری را انتخاب کنید"
              canSearch
              portal
              hasClear
              validate={validators.required}
              emptyAction={{
                title: "مشتری پیدا نشد!",
                description: "برای افزودن مشتری، روی دکمه + کلیک کنید.",
                icon: <IconUserPlus width={16} height={16} />,
                tooltip: "افزودن مشتری",
                onAction: () => addCustomerRef.current.open(),
              }}
            />
          </ComboboxData>

          <ModalFooter
            submitButtonText="ادامه"
            onOpenChange={handleOpenChange}
            planLocked={!canWriteLoans} planFeature="loans"
          />
        </RForm>
      </ResponsiveModal>

      <AddCustomerModal
        ref={addCustomerRef}
        onCreated={(customer) =>
          methods.setValue("customer", customer, {
            shouldDirty: true,
            shouldValidate: true,
          })
        }
      />
    </>
  );
};

export default SelectLoanCustomerModal;
