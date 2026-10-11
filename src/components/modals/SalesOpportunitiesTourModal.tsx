"use client";

import OpportunitiesOnboardingTourCard from "@/modules/dashboard/components/OpportunitiesOnboardingTourCard";
import { IconArrowLeft, IconArrowRight, IconClose, IconRouting } from "icons";
import { useState } from "react";
import Button from "st/components/Button";
import { ResponsiveModal } from "st/components/Modal";
import ProgressLine from "st/components/Progress/ProgressLine";
import { ModalRefType, useModalController } from "st/hooks/ModalRef";
import { e2p } from "st/utils/parser";

type Step = {
  title: string;
  subtitle?: string;
  heading?: string;
  description: string;
};

const STEPS: Step[] = [
  {
    title: "راهنمای فرصت‌های فروش",
    subtitle: "شروع سریع",
    heading: "فرصت‌های فروش را مرحله‌به‌مرحله مدیریت کنید",
    description:
      "در این راهنمای کوتاه یاد می‌گیرید هر فرصت کجای مسیر مشتری قرار دارد، چه اقدامی باید انجام شود و چطور آن را تا خرید پیش ببرید.",
  },
  {
    title: "فرصت فروش چیست؟",
    description:
      "هر مشتری بالقوه قبل از تبدیل شدن به پروژه، یک فرصت فروش است. این صفحه محل مدیریت همین مسیر است.",
  },
  {
    title: "جایگاه در مسیر مشتری",
    description:
      "این مسیر نشان می‌دهد فرصت در کدام بخش از سفر مشتری قرار دارد؛ از آگاهی تا تصمیم و خرید.",
  },
  {
    title: "سریع به مورد مورد نظر برسید",
    description:
      "با جستجو و فیلتر، فرصت‌های جدید، نیازمند پیگیری یا منتظر پاسخ را سریع پیدا کنید.",
  },
];

const INTRO_CARDS = [
  { title: "مسیر را ببین", description: "جایگاه فرصت در Journey مشخص است." },
  {
    title: "اقدام بعدی را انجام بده",
    description: "روی هر کارت قدم بعدی مشخص است.",
  },
  {
    title: "نتیجه را ثبت کنید",
    description: "پیگیری، تبدیل یا بستن فرصت را ثبت کنید.",
  },
];

type Props = {
  ref: ModalRefType;
  onFinish?: () => void;
};

const SalesOpportunitiesTourModal = ({ ref, onFinish }: Props) => {
  const [stepIndex, setStepIndex] = useState(0);
  const { isOpen, setIsOpen } = useModalController({
    ref,
    onOpen: () => setStepIndex(0),
  });

  const step = STEPS[stepIndex];
  const isFirst = stepIndex === 0;
  const isLast = stepIndex === STEPS.length - 1;
  const progress = Math.round(((stepIndex + 1) / STEPS.length) * 100);

  const close = () => setIsOpen(false);
  const finish = () => {
    onFinish?.();
    close();
  };

  return (
    <ResponsiveModal
      isOpen={isOpen}
      onOpenChange={setIsOpen}
      modalName="SalesOpportunitiesTourModal"
      desktopModalClassName="w-[500px]"
    >
      <div
        key={stepIndex}
        className="gap-24x animate-in fade-in flex flex-col duration-300"
      >
        <div className="gap-8x flex items-center justify-between">
          <div className="gap-8x flex min-w-0 items-center">
            <span className="bg-surface-brandSubtle text-font-brand rounded-8r flex size-10 shrink-0 items-center justify-center">
              <IconRouting className="size-6" />
            </span>
            <div className="gap-2x flex min-w-0 flex-col">
              <h6 className="heading-b6 text-font-default">{step.title}</h6>
              {step.subtitle && (
                <p className="body-xs text-font-neutral">{step.subtitle}</p>
              )}
            </div>
          </div>
          <Button
            iconLeft={<IconClose />}
            color="ghost"
            shape="rounded"
            aria-label="بستن"
            onPress={close}
          />
        </div>

        <div className="gap-8x flex flex-col">
          {step.heading && (
            <p className="heading-6 text-font-default">{step.heading}</p>
          )}
          <p className="body-md text-font-neutral leading-7">
            {step.description}
          </p>
        </div>

        {isFirst && (
          <div className="gap-12x flex flex-col">
            {INTRO_CARDS.map((card, i) => (
              <OpportunitiesOnboardingTourCard
                key={card.title}
                step={i + 1}
                title={card.title}
                description={card.description}
              />
            ))}
          </div>
        )}

        <div className="gap-8x flex flex-col">
          <div className="flex items-center justify-between">
            <span className="body-xs text-font-neutral">پیشرفت یادگیری</span>
            <span className="body-xs text-font-brand">
              {e2p(String(progress))}٪
            </span>
          </div>
          {/* ProgressLine is LTR; remaining part first so the fill starts on the right (RTL) */}
          <div
            role="progressbar"
            aria-valuenow={progress}
            aria-valuemin={0}
            aria-valuemax={100}
            className="border-border-brandSubtle rounded-full border"
          >
            <ProgressLine
              height={12}
              gap={0}
              items={[
                { value: 100 - progress },
                { value: progress, className: "bg-primary-500" },
              ]}
            />
          </div>
        </div>

        <div className="pt-12x gap-16x border-border-subtle flex flex-col-reverse border-t border-dashed sm:flex-row">
          {isFirst ? (
            <Button color="ghost" className="w-full" onPress={close}>
              فعلا رد می‌کنم
            </Button>
          ) : (
            <Button
              color="ghost"
              className="w-full"
              iconLeft={<IconArrowRight className="shrink-0" />}
              onPress={() => setStepIndex((i) => i - 1)}
            >
              مرحله قبل
            </Button>
          )}
          {isLast ? (
            <Button className="w-full" onPress={finish}>
              تمام شد
            </Button>
          ) : (
            <Button
              className="w-full"
              iconLeft={
                isFirst ? undefined : <IconArrowLeft className="shrink-0" />
              }
              onPress={() => setStepIndex((i) => i + 1)}
            >
              {isFirst ? "شروع آموزش" : "مرحله بعد"}
            </Button>
          )}
        </div>
      </div>
    </ResponsiveModal>
  );
};

export default SalesOpportunitiesTourModal;
