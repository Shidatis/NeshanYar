"use client";

import ModalHeader from "@/components/modals/ModalHeader";
import Button from "st/components/Button";
import { ResponsiveModal } from "st/components/Modal";
import { ModalRefType, useModalController } from "st/hooks/ModalRef";

type SmsCreditPlan = {
  title: string;
  smsCount: string;
  price: string;
  features: string[];
};

const SMS_CREDIT_PLANS: SmsCreditPlan[] = [
  {
    title: "پایه",
    smsCount: "500",
    price: "150,000",
    features: [
      "هزینه هر پیامک: 300 تومان",
      "مناسب اطلاع‌رسانی‌های روزمره",
      "بدون محدودیت زمانی مصرف اعتبار",
      "دسترسی به تمامی امکانات پیامکی",
    ],
  },
  {
    title: "اقتصادی",
    smsCount: "2000",
    price: "500,000",
    features: [
      "هزینه هر پیامک: 250 تومان",
      "17% صرفه‌جویی نسبت به بسته پایه",
      "بدون محدودیت زمانی مصرف اعتبار",
      "دسترسی به تمامی امکانات پیامکی",
    ],
  },
  {
    title: "پرمصرف",
    smsCount: "5000",
    price: "1,000,000",
    features: [
      "هزینه هر پیامک: 200 تومان",
      "33% صرفه‌جویی نسبت به بسته پایه",
      "بدون محدودیت زمانی مصرف اعتبار",
      "دسترسی به تمامی امکانات پیامکی",
    ],
  },
];

export default function SmsCreditModal({ ref }: { ref: ModalRefType }) {
  const { isOpen, setIsOpen } = useModalController({ ref });

  return (
    <ResponsiveModal
      isOpen={isOpen}
      onOpenChange={setIsOpen}
      desktopModalClassName="w-full max-w-[900px]"
      modalName="sms-panel-credit"
    >
      <ModalHeader
        title="افزایش اعتبار پنل پیامکی"
        description="بسته متناسب با نیاز خود را انتخاب کنید."
        onOpenChange={setIsOpen}
      />

      <div className="gap-16x grid grid-cols-1 md:grid-cols-3">
        {SMS_CREDIT_PLANS.map((plan) => (
          <div
            key={plan.title}
            className="border-border-subtle rounded-12r p-16x gap-16x flex flex-col border"
          >
            <h3 className="heading-b6">{plan.title}</h3>

            <div className="gap-8x flex items-center justify-between">
              <p className="body-base">
                <span className="heading-b6">{plan.price}</span> تومان
              </p>
              <span className="body-base text-font-brand">
                {plan.smsCount} پیامک
              </span>
            </div>

            <ul className="gap-8x body-base flex list-disc flex-col ps-16x">
              {plan.features.map((feature) => (
                <li key={feature}>{feature}</li>
              ))}
            </ul>

            <Button className="w-full mt-auto">خرید اعتبار</Button>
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
