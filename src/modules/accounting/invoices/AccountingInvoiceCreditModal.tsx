"use client";

import ModalHeader from "@/components/modals/ModalHeader";
import Button from "st/components/Button";
import { ResponsiveModal } from "st/components/Modal";
import { ModalRefType, useModalController } from "st/hooks/ModalRef";
import { useAccountingWrite } from "@/modules/dashboard/subscription/useAccountingWrite";

type InvoiceCreditPlan = {
  title: string;
  description: string;
  invoiceCount: string;
  price: string;
  features: string[];
};

const INVOICE_CREDIT_PLANS: InvoiceCreditPlan[] = [
  {
    title: "پایه",
    description: "مناسب کسب‌وکارهای کوچک",
    invoiceCount: "100",
    price: "200,000",
    features: [
      "هر فاکتور 2,000 تومان",
      "بدون انقضای اعتبار",
      "بدون محدودیت مبلغ فاکتور",
    ],
  },
  {
    title: "اقتصادی",
    description: "مناسب کسب‌وکارهای فعال",
    invoiceCount: "500",
    price: "750,000",
    features: [
      "هر فاکتور 1,500 تومان",
      "بدون انقضای اعتبار",
      "بدون محدودیت مبلغ فاکتور",
    ],
  },
  {
    title: "پرمصرف",
    description: "مناسب کسب‌وکارهای پرتراکنش",
    invoiceCount: "1000",
    price: "1,200,000",
    features: [
      "هر فاکتور 1,200 تومان",
      "بدون انقضای اعتبار",
      "بدون محدودیت مبلغ فاکتور",
    ],
  },
];

export default function AccountingInvoiceCreditModal({
  ref,
}: {
  ref: ModalRefType;
}) {
  const { isOpen, setIsOpen } = useModalController({ ref });
  const canWrite = useAccountingWrite();

  return (
    <ResponsiveModal
      isOpen={isOpen}
      onOpenChange={setIsOpen}
      desktopModalClassName="w-full max-w-[900px]"
      modalName="accounting-invoice-credit"
    >
      <ModalHeader
        title="افزایش اعتبار ثبت فاکتور"
        description="بسته متناسب با نیاز خود را انتخاب کنید."
        onOpenChange={setIsOpen}
      />

      <div className="gap-16x grid grid-cols-1 md:grid-cols-3">
        {INVOICE_CREDIT_PLANS.map((plan) => (
          <div
            key={plan.title}
            className="border-border-subtle rounded-12r p-16x gap-16x flex flex-col border"
          >
            <div className="gap-4x flex flex-col">
              <h3 className="heading-b6">{plan.title}</h3>
              <p className="body-base text-font-neutral">{plan.description}</p>
            </div>

            <div className="gap-8x flex items-center justify-between">
              <p className="body-base">
                <span className="heading-b6">{plan.price}</span> تومان
              </p>
              <span className="body-base text-font-brand">
                {plan.invoiceCount} فاکتور
              </span>
            </div>

            <ul className="gap-8x body-base flex list-disc flex-col ps-16x">
              {plan.features.map((feature) => (
                <li key={feature}>{feature}</li>
              ))}
            </ul>

            <Button className="w-full" planLocked={!canWrite} planFeature="accounting">
              خرید اعتبار
            </Button>
          </div>
        ))}
      </div>

      <div className="pt-12x border-border-subtle flex border-t border-dashed">
        <Button color="ghost" onPress={() => setIsOpen(false)}>
          بستن
        </Button>
      </div>
    </ResponsiveModal>
  );
}
