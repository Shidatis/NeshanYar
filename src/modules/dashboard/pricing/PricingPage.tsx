'use client'

import { useState } from "react";
import { IconArrowLeft, IconTarget } from "icons";
import Button from "st/components/Button";
import { GetApi } from "st/constants/api";
import { useSearchParams } from "next/navigation";
import { useApiQuery } from "st/hooks/useApi";
import { useRouter } from "next/navigation";
import { useModalRef } from "st/hooks/ModalRef";
import CustomerSelectionModal, {
  type SelectedCustomer,
} from "./CustomerSelectionModal";
import PricingForm from "./form/PricingForm";

type PricingSource = "opportunity" | "customer" | "preInvoice";
type PricingSourceConfig = {
  url: (id: string) => string;
  key: (id: string) => readonly unknown[];
};

const isPricingSource = (value: string | null): value is PricingSource => {
  return (
    value === "opportunity" || value === "customer" || value === "preInvoice"
  );
};

const pricingSourceConfig = {
  customer: {
    url: (id: string) => `/api/customers/${id}`,
    key: (id: string) => ["/customers", id],
  },

  opportunity: {
    url: (id: string) => GetApi.salesOpDetail.url(id),
    key: (id: string) => [...GetApi.salesOpDetail.key(id)],
  },

  preInvoice: {
    url: (id: string) => `/api/pre-invoices/${id}`,
    key: (id: string) => ["/pre-invoices", id],
  },
} satisfies Record<PricingSource, PricingSourceConfig>;

const PricingPage = () => {
  const customerRef = useModalRef();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [selectedCustomer, setSelectedCustomer] =
    useState<SelectedCustomer>(null);

  const sourceParam = searchParams.get("source");
  const id = searchParams.get("id");

  const source = isPricingSource(sourceParam) ? sourceParam : null;

  const config = source ? pricingSourceConfig[source] : null;

  const isDirectEntry = !sourceParam && !id;

  const hasSource = !!config && !!id;

  const hasInvalidParams = !isDirectEntry && !hasSource;

  const { data: sourceData } = useApiQuery<{ data: any }>({
    url: hasSource ? config.url(id) : "",
    queryKey: hasSource ? config.key(id) : ["pricing-direct"],
    queryOptions: {
      enabled: hasSource,
    },
  });

  const customerName = selectedCustomer
    ? selectedCustomer.fullName
    : isDirectEntry
      ? "هیچ مشتری انتخاب نشده!"
      : sourceData?.data?.customerName;

  const opportunityName = selectedCustomer
    ? "هنوز فرصتی انتخاب نشده"
    : isDirectEntry
      ? "ابتدا یک مشتری انتخاب کنید."
      : sourceData?.data?.title;


  if (hasInvalidParams) {
    return (
      <div className="flex min-h-[300px] flex-col items-center justify-center gap-16x">
        <p className="body-base text-font-default">
          اطلاعات ورودی صفحه قیمت‌گذاری نامعتبر است.
        </p>

        <Button
          onPress={() => router.replace("/dashboard/pricing")}
          color="error"
        >
          شروع قیمت‌گذاری جدید
        </Button>
      </div>
    );
  }

  return (
    <div className="">
      <div className="p-16x md:hidden flex justify-center shadow-md w-full">
        <Button
          variant="default"
          color="ghost"
          size="lg"
          className="w-full"
          iconLeft={<IconArrowLeft width={24} height={24} />}
          onClick={() => router.push("/dashboard")}
        >
          بازگشت به داشبورد
        </Button>
      </div>
      <div className="flex flex-col gap-32x py-32x lg:gap-16x px-16x">
        <div className="flex flex-col gap-16x">
          <div className="flex flex-col gap-8x text-font-default">
            <div className="flex flex-row items-center gap-8x ">
              <IconTarget width={24} height={24} />
              <h5 className="heading-b5">قیمت گذاری</h5>
            </div>
            <p className="body-base">
              قیمت نهایی سفارش را بر اساس مشخصات، متریال و نیازهای مشتری محاسبه
              و برای ارسال یا ذخیره آماده کنید.
            </p>
          </div>
          <div className="divide-y divide-border-subtle rounded-12r border border-border-subtle">
            <div className="flex flex-col gap-8x p-16x text-font-default">
              <h6 className="heading-b6">مشتری و فرصت فروش</h6>
              <p className="body-base">
                این قیمت مستقیماً به پیش‌فاکتور مشتری و فرصت متصل می‌شود.
              </p>
            </div>
            <div className="gap-16x rounded-10r p-16x">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-16x p-16x rounded-10r bg-surface-brandSubtle">
                <div className="flex flex-col gap-4x">
                  <h5 className="heading-b5 text-font-default">
                    {customerName}
                  </h5>
                  <p className="body-base text-font-neutral">
                    {`فرصت: ${opportunityName}`}
                  </p>
                </div>
                {isDirectEntry && (
                  <Button size="lg" onPress={() => customerRef.current.open()}>
                    {selectedCustomer ? "تغییر مشتری" : "انتخاب مشتری"}
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
      <CustomerSelectionModal
        ref={customerRef}
        customerName={selectedCustomer?.fullName}
        customerPhone={selectedCustomer?.primaryPhone}
        onSelect={setSelectedCustomer}
      />
      <PricingForm />
    </div>
  );
};

export default PricingPage;