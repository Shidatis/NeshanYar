"use client";

import { AddSaleChanceFormContent } from "@/components/modals/AddSaleChanceFormContent";
import { IconAdd, IconDatabase } from "icons";
import { useState } from "react";
import type { ComboOption } from "st/components/Form/Combobox/Combobox";
import Button from "st/components/Button";
import { SearchBar } from "st/components/Table";
import { GetApi } from "st/constants/api";
import { useApiQuery } from "st/hooks/useApi";
import { toJalali } from "st/utils/utils";
import { usePlanAccess } from "@/modules/dashboard/subscription/usePlanAccess";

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

const toSelectedFromCreated = (
  opportunity: ComboOption,
): SelectedSalesOpportunity => ({
  id: String(opportunity.id),
  title: String(opportunity.label),
  customer:
    opportunity.customerId != null
      ? {
          id: String(opportunity.customerId),
          fullName: String(opportunity.customerName ?? ""),
          primaryPhone: String(opportunity.customerPhone ?? ""),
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
  const [addingOpportunity, setAddingOpportunity] = useState(false);
  const { canOperate } = usePlanAccess();
  const canWriteCrm = canOperate("crm");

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

  if (addingOpportunity) {
    return (
      <AddSaleChanceFormContent
        onCancel={() => setAddingOpportunity(false)}
        onCreated={(opportunity) =>
          onSelect(toSelectedFromCreated(opportunity))
        }
      />
    );
  }

  return (
    <div className="gap-24x flex flex-col">
      <div className="gap-2x pb-12x border-border-subtle flex flex-col border-b border-dashed">
        <h6 className="heading-b6 text-font-default">انتخاب فرصت فروش</h6>
        <p className="body-base text-font-neutral">
          فرصت فروش را برای این قیمت‌گذاری انتخاب کنید. اگر فرصت در لیست نیست،
          همین‌جا می‌توانید فرصت و در صورت نیاز مشتری جدید بسازید.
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
        <div className="gap-8x flex flex-row items-center justify-between">
          <h6 className="heading-b6 text-font-default">
            {search ? "نتایج جستجو" : "فرصت‌های پیشنهادی"}
          </h6>
          <Button
            variant="outlined"
            color="ghost"
            size="sm"
            iconLeft={<IconAdd />}
            onPress={() => setAddingOpportunity(true)}
            planLocked={!canWriteCrm} planFeature="crm"
          >
            افزودن فرصت فروش
          </Button>
        </div>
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
          ) : !isLoading ? (
            <EmptyOpportunities
              search={search}
              onAdd={() => setAddingOpportunity(true)}
              canWriteCrm={canWriteCrm}
            />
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

const EmptyOpportunities = ({
  search,
  onAdd,
  canWriteCrm,
}: {
  search?: string;
  onAdd: () => void;
  canWriteCrm?: boolean;
}) => (
  <div className="p-16x gap-16x rounded-8r border-border-brandSubtle bg-surface-default flex flex-col items-center border border-dashed">
    <div className="bg-surface-brandMuted rounded-8r p-8x text-font-brand w-fit">
      <IconDatabase width={24} height={24} color="" />
    </div>
    <h6 className="heading-b6 text-font-default">
      {search
        ? `فرصت فروش «${search}» پیدا نشد.`
        : "فرصت فروشی برای نمایش وجود ندارد."}
    </h6>
    <p className="body-base text-font-neutral text-center">
      می‌توانید همین‌جا فرصت فروش جدید بسازید و در صورت نیاز مشتری هم اضافه
      کنید.
    </p>
    <Button iconLeft={<IconAdd />} onPress={onAdd} planLocked={!canWriteCrm} planFeature="crm">
      افزودن فرصت فروش
    </Button>
  </div>
);
