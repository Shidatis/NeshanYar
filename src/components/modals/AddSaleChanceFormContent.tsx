"use client";

import { IconClose, IconUserPlus } from "icons";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo } from "react";
import { useForm } from "react-hook-form";
import Button from "st/components/Button";
import Combobox, {
  type ComboOption,
} from "st/components/Form/Combobox/Combobox";
import ComboboxData from "st/components/Form/ComboboxData";
import RField from "st/components/Form/RField";
import RForm from "st/components/Form/RForm";
import TextAreaInput from "st/components/Form/TextAreaInput";
import TextInput from "st/components/Form/TextInput";
import { SALES_OP_CHECKLIST_KEY } from "@/modules/dashboard/opportunity/useOpportunityChecklist";
import { GetApi, SendApi } from "st/constants/api";
import { AllTab } from "st/constants/tabular";
import { validators } from "st/constants/validators";
import { useModalRef } from "st/hooks/ModalRef";
import { useApiMutation } from "st/hooks/useApi";
import { useUserStore } from "st/store/user";
import AddCustomerModal from "./AddCustomerModal";

type AddSaleChanceForm = {
  customer: ComboOption | null;
  chanceName: string;
  chanceValue: string;
  chanceDescription: string;
};

type CreateSalesOpBody = {
  title: string;
  approximateValueToman: number;
  customerId?: string;
  ownerUserId: string;
  description?: string;
  stage: "awareness";
};

type CreateSalesOpResponse = {
  id?: string | number;
  data?: { id?: string | number };
};

type Props = {
  onCancel: () => void;
  onSuccess?: () => void;
  onCreated?: (opportunity: ComboOption) => void;
  customerId?: string;
  customerName?: string;
};

export function AddSaleChanceFormContent({
  onCancel,
  onSuccess,
  onCreated,
  customerId,
  customerName,
}: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const isCustomerLocked = Boolean(customerId);
  const addCustomerRef = useModalRef();

  const lockedCustomer = useMemo<ComboOption | null>(
    () => (customerId ? { id: customerId, label: customerName ?? "" } : null),
    [customerId, customerName],
  );

  const getDefaultValues = (): AddSaleChanceForm => ({
    customer: lockedCustomer,
    chanceName: "",
    chanceValue: "",
    chanceDescription: "",
  });

  const methods = useForm<AddSaleChanceForm>({
    defaultValues: getDefaultValues(),
  });

  useEffect(() => {
    if (lockedCustomer) methods.setValue("customer", lockedCustomer);
  }, [lockedCustomer, methods]);

  const { mutate, isPending } = useApiMutation<
    CreateSalesOpResponse,
    CreateSalesOpBody
  >({
    url: SendApi.salesOp,
    invalidateQueries: [
      GetApi.salesOp.key,
      GetApi.salesOpSummary.key,
      SALES_OP_CHECKLIST_KEY,
      GetApi.customers.key,
      GetApi.customersSummary.key,
      ...(customerId ? [GetApi.customer.key(customerId)] : []),
    ],
    successMessage: "فرصت فروش با موفقیت ثبت شد",
    onSuccess: (response, body) => {
      useUserStore.getState().markProgress("hasSalesOpportunity");
      const id = response?.data?.id ?? response?.id;
      if (id != null) {
        const customer = methods.getValues("customer");
        onCreated?.({
          id,
          label: body.title,
          ...(customer?.id != null
            ? {
                customerId: customer.id,
                customerName: customer.label,
                customerPhone:
                  typeof customer.primaryPhone === "string"
                    ? customer.primaryPhone
                    : undefined,
              }
            : body.customerId
              ? { customerId: body.customerId }
              : {}),
        });
      }
      methods.reset(getDefaultValues());
      onSuccess?.();
      onCancel();
      if (!onCreated && !onSuccess && pathname !== AllTab.Opportunity.link) {
        router.push(AllTab.Opportunity.link);
      }
    },
  });

  const handleSubmit = (values: AddSaleChanceForm) => {
    const ownerUserId = useUserStore.getState().user?.id;
    if (!ownerUserId) return;

    const selectedCustomerId = isCustomerLocked
      ? customerId
      : values.customer?.id != null
        ? String(values.customer.id)
        : undefined;
    const description = values.chanceDescription?.trim();

    mutate({
      title: values.chanceName.trim(),
      approximateValueToman: Number(values.chanceValue),
      ...(selectedCustomerId ? { customerId: selectedCustomerId } : {}),
      ownerUserId,
      ...(description ? { description } : {}),
      stage: "awareness",
    });
  };

  const form = (
    <RForm
      className="gap-24x flex flex-col items-start"
      methods={methods}
      onSubmit={handleSubmit}
    >
      <div className="pb-12x flex w-full flex-col items-start justify-between md:flex-row md:items-center md:pb-0">
        <div className="gap-16x md:gap-2x flex flex-col">
          <h6 className="heading-b6 text-font-default">افزودن فرصت فروش</h6>
          <p className="body-base text-font-neutral">
            پرونده مشتری را در چند قدم کوتاه ثبت کنید
          </p>
        </div>
        <Button
          shape="rounded"
          color="ghost"
          className="hidden md:block"
          onPress={onCancel}
          iconLeft={<IconClose />}
          aria-label="بستن"
          // iconOnly
        />
      </div>
      <div className="gap-16x grid w-full grid-cols-1 md:grid-cols-2">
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
            isDisabled={isCustomerLocked}
            hasClear={!isCustomerLocked}
            emptyAction={{
              title: "مشتری پیدا نشد!",
              description: "برای افزودن مشتری، روی دکمه + کلیک کنید.",
              icon: <IconUserPlus width={16} height={16} />,
              tooltip: "افزودن مشتری",
              onAction: () => addCustomerRef.current.open(),
            }}
          />
        </ComboboxData>
        <RField
          name="chanceName"
          label="نام فرصت"
          Component={TextInput}
          placeholder="مثلا فرصت فروش"
          validate={validators.required}
        />
        <RField
          name="chanceValue"
          label="ارزش تقریبی پروژه"
          Component={TextInput}
          placeholder="مثلا 100000000"
          Left={<p className="body-base text-font-neutral">تومان</p>}
          number
          hasSeparator
          className="md:col-span-2"
        />
        <RField
          name="chanceDescription"
          label="توضیح کوتاه (اختیاری)"
          Component={TextAreaInput}
          rows={4}
          placeholder="هرگونه توضیح اضافه در ارتباط با این فرصت فروش را اینجا وارد کنید."
          className="md:col-span-2"
        />
      </div>
      <div className="gap-16x pt-12x border-border-subtle grid w-full border-t border-dashed md:grid-cols-2">
        <Button
          size="lg"
          color="primary"
          type="submit"
          className="md:order-2"
          isPending={isPending}
        >
          ثبت فرصت فروش
        </Button>
        <Button
          size="lg"
          color="ghost"
          onPress={() => {
            methods.reset(getDefaultValues());
            onCancel();
          }}
        >
          لغو و بازگشت
        </Button>
      </div>
    </RForm>
  );

  return (
    <>
      {form}
      {!isCustomerLocked && (
        <AddCustomerModal
          ref={addCustomerRef}
          onCreated={(customer) =>
            methods.setValue("customer", customer, {
              shouldDirty: true,
              shouldValidate: true,
            })
          }
        />
      )}
    </>
  );
}
