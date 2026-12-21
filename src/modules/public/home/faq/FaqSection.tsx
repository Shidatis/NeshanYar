import { IconArrowLeft } from "icons";
import { Suspense } from "react";
import Link from "next/link";
import Button from "st/components/Button";
import SectionTitle from "@/components/SectionTitle";
import { cn } from "tailwind-variants";
import { AllTab } from "st/constants/tabular";
import FaqData, { FaqDataSkeleton } from "./FaqData";

const FaqSection = () => {
  return (
    <section
      className={cn(
        "bg-[linear-gradient(111.86deg,color-mix(in_srgb,var(--color-surface-defaultWhite)_30%,transparent)_83.78%,color-mix(in_srgb,var(--color-surface-brandMuted)_30%,transparent)_100%),linear-gradient(114.47deg,var(--color-surface-brandMuted)_0%,var(--color-surface-defaultWhite)_19.72%)]",
        "py-40x lg:py-64x",
      )}
    >
      <div className="home-section-x gap-40x flex flex-col">
        <div className="gap-16x flex w-full flex-col md:flex-row md:items-end">
          <div className="gap-8x flex grow flex-col">
            <p className="heading-b6 text-font-brand">سوالات متداول</p>
            <SectionTitle reveal>
              سوالی داری؟ از این بخش می‌تونی بخشی از پرتکرار ترین پرسش‌هارو
              مشاهده کنی
            </SectionTitle>
          </div>
          <Link href={AllTab.faq.link}>
            <Button
              color="ghost"
              iconLeft={<IconArrowLeft />}
              variant="outlined"
              className="w-full md:w-auto"
              shape="rounded"
            >
              مشاهده همه سوالات متداول
            </Button>
          </Link>
        </div>
        <Suspense fallback={<FaqDataSkeleton />}>
          <FaqData />
        </Suspense>
      </div>
    </section>
  );
};

export default FaqSection;
