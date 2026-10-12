"use client";

import { PERSON_TYPE_ITEMS } from "@/constants/constants";
import { IconAdd, IconClose, IconDatabase } from "icons";
import { useState } from "react";
import { useForm } from "react-hook-form";
import Button from "st/components/Button";
import ComboboxById from "st/components/Form/Combobox/ComboboxById";
import RField from "st/components/Form/RField";
import RForm from "st/components/Form/RForm";
import TextInput from "st/components/Form/TextInput";
import { SearchBar } from "st/components/Table";
import { GetApi, SendApi } from "st/constants/api";
import { validators } from "st/constants/validators";
import { useApiMutation, useApiQuery } from "st/hooks/useApi";

export type SelectedCustomer = {
  id: string;
  fullName: string;
  primaryPhone: string;
};

type CreateCustomerBody = {
  type: string;
  fullName: string;
  primaryPhone?: string;
};

type CreateCustomerResponse = {
  data?: {
    id?: string | number;
  };
  id?: string | number;
};

type QuickAddFormValues = {
  fullName: string;
  phoneNumber?: string;
  customerType: string;
};

interface AddCustomerContentProps {
  onCancel: () => void;
  customerName?: string;
  customerPhone?: string;
  onSelect: (customer: SelectedCustomer) => void;
}

const AddCustomerContent = ({
  onCancel,
  customerName,
  customerPhone,
  onSelect,
}: AddCustomerContentProps) => {
  const [search, setSearch] = useState<string | undefined>();

  const { data: suggestedCustomers, isLoading } = useApiQuery<{ data: any }>({
    url: GetApi.customers.url,
    queryKey: GetApi.customers.key,
    params: {
      tab: "all",
      limit: 3,
      search,
    },
  });
  const items = suggestedCustomers?.data?.items ?? [];

  return (
    <div className="flex flex-col gap-24x">
      <div className="flex flex-col gap-2x pb-12x border-b border-dashed border-border-subtle">
        <h6 className="heading-b6 text-font-default">انتخاب مشتری</h6>
        <p className="body-base text-font-neutral">
          مشتری را برای این قیمت‌گذاری انتخاب کنید. اگر مشتری در لیست نیست،
          همین‌جا امکان افزودن مشتری وجود دارد.
        </p>
      </div>
      <div className="flex flex-col gap-16x">
        <div className="flex flex-col gap-16x p-16x bg-surface-brandSubtle rounded-10r">
          <h6 className="heading-b6 text-font-default">
            {`مشتری فعلی: ${customerName || "---"}`}
          </h6>
          <p className="body-base text-font-neutral">
            {`شماره تماس: ${customerPhone || "---"}`}
          </p>
        </div>
      </div>
      <div className="flex flex-col gap-8x">
        <SearchBar
          search={search}
          onSearchChange={setSearch}
          clear
          placeholder="جستجو نام، شماره تماس یا نام شرکت ..."
        />
        <p className="body-base text-font-neutral">
          نام یا شماره تماس مشتری را وارد کنید.
        </p>
      </div>
      <div className="flex flex-col gap-8x">
        <h6 className="heading-b6 text-font-default">
          {search ? "نتایج جستجو" : "مشتریان پیشنهادی"}
        </h6>
        <div className="flex flex-col gap-12x w-full">
          {items.length > 0
            ? items.map(
                (customer: {
                  id: string;
                  fullName: string;
                  primaryPhone: string;
                }) => (
                  <ChooseCustomerCard
                    key={customer.id}
                    customerName={customer.fullName}
                    customerPhone={customer.primaryPhone}
                    onSelect={() =>
                      onSelect({
                        id: customer.id,
                        fullName: customer.fullName,
                        primaryPhone: customer.primaryPhone,
                      })
                    }
                  />
                ),
              )
            : !isLoading && search
              ? (
                  <NoResults fullName={search} onSelect={onSelect} />
                )
              : null}
        </div>
      </div>
      <div className="pt-12x border-t border-dashed border-border-subtle">
        <Button color="ghost" className="w-full" onPress={onCancel}>
          لغو و بازگشت
        </Button>
      </div>
    </div>
  );
};

export default AddCustomerContent;

const ChooseCustomerCard = ({
  customerName,
  customerPhone,
  onSelect,
}: {
  customerName: string;
  customerPhone: string;
  onSelect: () => void;
}) => {
  return (
    <div className="p-8x flex flex-row items-center justify-between rounded-8r border border-border-subtle">
      <div className="flex flex-col gap-2x">
        <h6 className="heading-6 text-font-default">{customerName}</h6>
        <p className="body-base text-font-neutral">
          شماره تماس:
          <br />
          {customerPhone}
        </p>
      </div>
      <Button variant="outlined" onPress={onSelect}>
        انتخاب
      </Button>
    </div>
  );
};

const NoResults = ({
  fullName,
  onSelect,
}: {
  fullName: string;
  onSelect: (customer: SelectedCustomer) => void;
}) => {
  const [addCustomer, setAddCustomer] = useState(false);

  return (
    <>
      {addCustomer ? (
        <AddCustomerForm
          fullName={fullName}
          onSelect={onSelect}
          onCancel={() => setAddCustomer(false)}
        />
      ) : (
        <div className="p-16x flex flex-col items-center gap-16x rounded-8r border border-border-brandSubtle border-dashed bg-surface-default">
          <div className="bg-surface-brandMuted rounded-8r p-8x text-font-brand w-fit">
            <IconDatabase width={24} height={24} color="" />
          </div>
          <h6 className="heading-b6 text-font-default">
            {`مشتری «${fullName}» پیدا نشد.`}
          </h6>
          <p className="body-base text-font-neutral text-center">
            لازم نیست از صفحه قیمت‌گذاری خارج شوید؛ مشتری را همین‌جا فقط با نام
            ثبت کنید و بعداً اطلاعات کامل او را تکمیل کنید.
          </p>
          <Button
            iconLeft={<IconAdd />}
            onPress={() => setAddCustomer(true)}
          >
            افزودن همین مشتری
          </Button>
        </div>
      )}
    </>
  );
};

const AddCustomerForm = ({
  fullName,
  onSelect,
  onCancel,
}: {
  fullName: string;
  onSelect: (customer: SelectedCustomer) => void;
  onCancel: () => void;
}) => {
  const methods = useForm<QuickAddFormValues>({
    defaultValues: {
      fullName,
      customerType: PERSON_TYPE_ITEMS[0].id as string,
    },
  });

  const { mutate, isPending } = useApiMutation<
    CreateCustomerResponse,
    CreateCustomerBody
  >({
    url: SendApi.createCustomer,
    invalidateQueries: [GetApi.customers.key, GetApi.customersSummary.key],
    onSuccess: (res, body) => {
      const id = res?.data?.id ?? res?.id;
      if (id == null) return;

      onSelect({
        id: String(id),
        fullName: body.fullName,
        primaryPhone: body.primaryPhone ?? "",
      });
    },
  });

  const handleSubmit = (values: QuickAddFormValues) => {
    mutate({
      type: values.customerType,
      fullName: values.fullName,
      primaryPhone: values.phoneNumber || undefined,
    });
  };

  return (
    <RForm
      methods={methods}
      onSubmit={handleSubmit}
      className="p-16x flex flex-col gap-16x rounded-8r border border-border-brandSubtle border-dashed bg-surface-default"
    >
      <div className="flex flex-row items-center justify-between w-full">
        <h6 className="heading-b6 text-font-default">افزودن مشتری جدید</h6>
        <IconClose
          width={24}
          height={24}
          className="cursor-pointer"
          color=""
          onClick={onCancel}
        />
      </div>
      <RField
        name="fullName"
        label="نام مشتری"
        placeholder="نام مشتری"
        Component={TextInput}
        hasStar
        validate={validators.required}
      />
      <RField
        name="phoneNumber"
        label="شماره تماس (اختیاری)"
        placeholder="09123456789"
        Component={TextInput}
        number
        hasSeparator={false}
        maxLength={11}
      />
      <RField
        name="customerType"
        label="نوع مشتری"
        Component={ComboboxById}
        items={PERSON_TYPE_ITEMS}
        validate={validators.required}
        hasClear={false}
        portal
        hasStar
      />
      <p className="body-base text-font-neutral">
        فقط نام و نوع مشتری برای ادامه قیمت‌گذاری الزامی است. اطلاعات تکمیلی را
        بعداً از پروفایل مشتری کامل کنید.
      </p>
      <div className="flex flex-col gap-8x">
        <Button type="submit" isPending={isPending}>
          افزودن و انتخاب مشتری
        </Button>
        <Button
          variant="outlined"
          color="ghost"
          onPress={onCancel}
          isDisabled={isPending}
        >
          انصراف
        </Button>
      </div>
    </RForm>
  );
};
