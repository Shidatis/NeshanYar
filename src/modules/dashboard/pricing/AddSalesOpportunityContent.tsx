"use client";

import { IconAdd, IconClose, IconDatabase } from "icons";
import { useState } from "react";
import { useForm } from "react-hook-form";
import Button from "st/components/Button";
import RField from "st/components/Form/RField";
import RForm from "st/components/Form/RForm";
import TextInput from "st/components/Form/TextInput";
import { SearchBar } from "st/components/Table";
import { GetApi, SendApi } from "st/constants/api";
import { validators } from "st/constants/validators";
import { useApiMutation, useApiQuery } from "st/hooks/useApi";
import { useUserStore } from "st/store/user";
import { toJalali } from "st/utils/utils";

export type SelectedSalesOpportunity = {
  id: string;
  title: string;
  createdAt?: string;
  customer?: {
    id: string;
    fullName: string;
    primaryPhone: string;
  };
};

type SalesOpListItem = {
  id: string;
  title: string;
  createdAt: string;
  customerId?: string | null;
  customerName?: string | null;
  customerPhone?: string | null;
};

type CreateSalesOpportunityBody = {
  title: string;
  approximateValueToman: number;
  ownerUserId: string;
  stage: "awareness";
};

type CreateSalesOpportunityResponse = {
  data?: {
    id?: string | number;
  };
  id?: string | number;
};

type QuickAddFormValues = {
  title: string;
};

interface AddCustomerContentProps {
  onCancel: () => void;
  opportunityName?: string;
  customerName?: string;
  customerPhone?: string;
  onSelect: (opportunity: SelectedSalesOpportunity) => void;
}

const toSelectedOpportunity = (
  item: SalesOpListItem,
): SelectedSalesOpportunity => ({
  id: item.id,
  title: item.title,
  createdAt: item.createdAt,
  customer: item.customerName
    ? {
        id: item.customerId ?? "",
        fullName: item.customerName,
        primaryPhone: item.customerPhone ?? "",
      }
    : undefined,
});

const AddSalesOpportunityContent = ({
  onCancel,
  opportunityName,
  customerName,
  customerPhone,
  onSelect,
}: AddCustomerContentProps) => {
  const [search, setSearch] = useState<string | undefined>();

  const { data: suggestedOpportunities, isLoading } = useApiQuery<{
    data?: {
      items?: SalesOpListItem[];
      columns?: { items?: SalesOpListItem[] }[];
    };
  }>({
    url: GetApi.salesOp.url,
    queryKey: GetApi.salesOp.key,
    params: {
      limit: 3,
      search,
    },
  });

  const items =
    suggestedOpportunities?.data?.items ??
    suggestedOpportunities?.data?.columns?.flatMap(
      (column) => column.items ?? [],
    ) ??
    [];

  return (
    <div className="gap-24x flex flex-col">
      <div className="gap-2x pb-12x border-border-subtle flex flex-col border-b border-dashed">
        <h6 className="heading-b6 text-font-default">انتخاب فرصت فروش</h6>
        <p className="body-base text-font-neutral">
          فرصت فروش را برای این قیمت‌گذاری انتخاب کنید. اگر فرصت در لیست نیست،
          همین‌جا امکان افزودن سریع وجود دارد.
        </p>
      </div>
      <div className="gap-16x flex flex-col">
        <div className="gap-16x p-16x bg-surface-brandSubtle rounded-10r flex flex-col">
          <h6 className="heading-b6 text-font-default">
            {`فرصت فروش فعلی: ${opportunityName || "---"}`}
          </h6>
          <div className="gap-16x flex flex-row items-center">
            <p className="body-base text-font-neutral">
              {`مشتری: ${customerName || "---"}`}
            </p>
            <p className="body-base text-font-neutral">
              {`شماره تماس: ${customerPhone || "---"}`}
            </p>
          </div>
        </div>
      </div>
      <SearchBar
        search={search}
        onSearchChange={setSearch}
        clear
        placeholder="جستجو براساس نام فرصت فروش ..."
      />
      <div className="gap-8x flex flex-col">
        <h6 className="heading-b6 text-font-default">
          {search ? "نتایج جستجو" : "فرصت‌های پیشنهادی"}
        </h6>
        <div className="gap-12x flex w-full flex-col">
          {items.length > 0 ? (
            items.map((item) => (
              <ChooseOpportunityCard
                key={item.id}
                title={item.title}
                createdAt={item.createdAt}
                customerName={item.customerName}
                onSelect={() => onSelect(toSelectedOpportunity(item))}
              />
            ))
          ) : !isLoading && search ? (
            <NoResults title={search} onSelect={onSelect} />
          ) : null}
        </div>
      </div>
      <div className="pt-12x border-border-subtle border-t border-dashed">
        <Button color="ghost" className="w-full" onPress={onCancel}>
          لغو و بازگشت
        </Button>
      </div>
    </div>
  );
};

export default AddSalesOpportunityContent;

const ChooseOpportunityCard = ({
  title,
  createdAt,
  customerName,
  onSelect,
}: {
  title: string;
  createdAt: string;
  customerName?: string | null;
  onSelect: () => void;
}) => {
  return (
    <div className="p-8x rounded-8r border-border-subtle flex flex-row items-center justify-between border">
      <div className="gap-2x flex flex-col">
        <h6 className="heading-6 text-font-default">{title}</h6>
        <p className="body-base text-font-neutral">
          مشتری: {customerName || "---"}
        </p>
        <p className="body-base text-font-neutral">
          تاریخ ایجاد:
          <br />
          <span dir="ltr"> {toJalali(createdAt, true)}</span>
        </p>
      </div>
      <Button variant="outlined" onPress={onSelect}>
        انتخاب
      </Button>
    </div>
  );
};

const NoResults = ({
  title,
  onSelect,
}: {
  title: string;
  onSelect: (opportunity: SelectedSalesOpportunity) => void;
}) => {
  const [addOpportunity, setAddOpportunity] = useState(false);

  return (
    <>
      {addOpportunity ? (
        <AddOpportunityForm
          title={title}
          onSelect={onSelect}
          onCancel={() => setAddOpportunity(false)}
        />
      ) : (
        <div className="p-16x gap-16x rounded-8r border-border-brandSubtle bg-surface-default flex flex-col items-center border border-dashed">
          <div className="bg-surface-brandMuted rounded-8r p-8x text-font-brand w-fit">
            <IconDatabase width={24} height={24} color="" />
          </div>
          <h6 className="heading-b6 text-font-default">
            {`فرصت فروش «${title}» پیدا نشد.`}
          </h6>
          <p className="body-base text-font-neutral text-center">
            لازم نیست از صفحه قیمت‌گذاری خارج شوید؛ فرصت را همین‌جا فقط با نام
            ثبت کنید و بعداً مشتری را به آن وصل کنید.
          </p>
          <Button
            iconLeft={<IconAdd />}
            onPress={() => setAddOpportunity(true)}
          >
            افزودن همین فرصت فروش
          </Button>
        </div>
      )}
    </>
  );
};

const AddOpportunityForm = ({
  title,
  onSelect,
  onCancel,
}: {
  title: string;
  onSelect: (opportunity: SelectedSalesOpportunity) => void;
  onCancel: () => void;
}) => {
  const methods = useForm<QuickAddFormValues>({
    defaultValues: {
      title,
    },
  });

  const { mutate, isPending } = useApiMutation<
    CreateSalesOpportunityResponse,
    CreateSalesOpportunityBody
  >({
    url: SendApi.salesOp,
    successMessage: "فرصت فروش ثبت شد",
    invalidateQueries: [GetApi.salesOp.key],
    onSuccess: (res, body) => {
      const id = res?.data?.id ?? res?.id;
      if (id == null) return;

      onSelect({
        id: String(id),
        title: body.title,
      });
    },
  });

  const handleSubmit = (values: QuickAddFormValues) => {
    const ownerUserId = useUserStore.getState().user?.id;
    if (!ownerUserId) return;

    mutate({
      title: values.title.trim(),
      approximateValueToman: 0,
      ownerUserId,
      stage: "awareness",
    });
  };

  return (
    <RForm
      methods={methods}
      onSubmit={handleSubmit}
      className="p-16x gap-16x rounded-8r border-border-brandSubtle bg-surface-default flex flex-col border border-dashed"
    >
      <div className="flex w-full flex-row items-center justify-between">
        <h6 className="heading-b6 text-font-default">افزودن فرصت فروش</h6>
        <IconClose
          width={24}
          height={24}
          className="cursor-pointer"
          color=""
          onClick={onCancel}
        />
      </div>
      <RField
        name="title"
        label="نام فرصت فروش"
        placeholder="نام فرصت فروش"
        Component={TextInput}
        hasStar
        validate={validators.required}
      />
      <p className="body-base text-font-neutral">
        فقط نام فرصت فروش برای ادامه قیمت‌گذاری الزامی است. مشتری و اطلاعات
        تکمیلی را بعداً از جزئیات فرصت کامل کنید.
      </p>
      <div className="gap-8x grid grid-cols-1 md:grid-cols-2">
        <Button type="submit" isPending={isPending} className="md:order-2">
          افزودن و انتخاب فرصت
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
