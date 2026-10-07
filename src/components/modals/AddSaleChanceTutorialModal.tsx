"use client";

import { AddSaleChanceFormContent } from "@/modules/dashboard/customers/details/components/AddSaleChanceFormContent";
import Image from "next/image";
import { useState } from "react";
import Button from "st/components/Button";
import { ResponsiveModal } from "st/components/Modal";
import { ModalRefType, useModalController } from "st/hooks/ModalRef";

type Step = "tutorial" | "form";

type Props = {
  ref: ModalRefType;
  customerId?: string;
  customerName?: string;
  onSuccess?: () => void;
};

const AddSaleChanceTutorialModal = ({
  ref,
  customerId,
  customerName,
  onSuccess,
}: Props) => {
  const [step, setStep] = useState<Step>("tutorial");
  const { isOpen, setIsOpen } = useModalController({
    ref,
    onOpen: () => setStep("tutorial"),
  });

  const close = () => setIsOpen(false);

  return (
    <ResponsiveModal
      isOpen={isOpen}
      onOpenChange={(open) => {
        setIsOpen(open);
        if (!open) {
          setTimeout(() => setStep("tutorial"), 300);
        }
      }}
      modalName="AddSaleChanceTutorialModal"
      desktopModalClassName="w-[550px]"
    >
      <div
        key={step}
        className="animate-in fade-in slide-in-from-bottom-2 duration-300"
      >
        {step === "tutorial" ? (
          <div className="gap-24x flex flex-col">
            <div className="gap-24x flex flex-col items-center">
              <Image
                src="/images/tutorials/business-leadership.svg"
                alt=""
                width={300}
                height={225}
                className="h-[225px] w-[300px]"
              />
              <div className="gap-8x flex w-full flex-col">
                <h6 className="heading-b6 text-font-default">فرصت فروش چیست؟</h6>
                <p className="body-base text-font-default">
                  فرصت فروش به معنای شناسایی و پیگیری یک مشتری بالقوه است که ممکن
                  است به سپردن یک پروژه به شما علاقه‌مند باشد. شما می‌توانید با
                  ثبت و مدیریت این فرصت‌ها، به بهبود روابط با مشتریان و افزایش
                  فروش کسب و کار خود کمک کنید. این ابزار به شما امکان می‌دهد تا
                  هر مرحله از تعامل با مشتری را پیگیری کنید و استراتژی‌های فروش
                  خود را بهینه‌سازی نمایید.
                </p>
              </div>
            </div>
            <div className="pt-12x gap-16x border-border-subtle flex flex-col-reverse border-t border-dashed sm:flex-row">
              <Button color="ghost" className="w-full" onPress={close}>
                لغو فرآیند
              </Button>
              <Button className="w-full" onPress={() => setStep("form")}>
                افزودن اولین فرصت فروش
              </Button>
            </div>
          </div>
        ) : (
          <AddSaleChanceFormContent
            onCancel={close}
            onSuccess={onSuccess}
            customerId={customerId}
            customerName={customerName}
          />
        )}
      </div>
    </ResponsiveModal>
  );
};

export default AddSaleChanceTutorialModal;
