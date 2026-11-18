"use client";

import Image from "next/image";
import React, { useMemo, useState } from "react";
import type { Key } from "react-aria-components";
import { useKeenSlider } from "keen-slider/react";
import "keen-slider/keen-slider.min.css";
import { IconPlay } from "icons";
import { resizeObserverPlugin } from "st/components/Slider/resizeObserverPlugin";
import RSegmentedTabs from "st/components/Tab/RSegmentedTabs";
import { cn } from "st/utils/utils";
import { StepTransition } from "@/modules/auth/StepTransition";

type HelpCategoryId =
  | "all"
  | "customers"
  | "sales"
  | "projects"
  | "invoices"
  | "followups"
  | "workspace";

type HelpTutorial = {
  id: string;
  title: string;
  categoryId: Exclude<HelpCategoryId, "all">;
  categoryLabel: string;
  typeLabel: string;
  duration: string;
  imageSrc: string;
  imageAlt: string;
};

const HELP_TABS: { id: HelpCategoryId; label: string }[] = [
  { id: "all", label: "همه آموزش‌ها" },
  { id: "customers", label: "مشتریان" },
  { id: "sales", label: "فرصت‌های فروش" },
  { id: "projects", label: "پروژه‌ها و سفارش‌ها" },
  { id: "invoices", label: "فاکتورها و قیمت‌گذاری" },
  { id: "followups", label: "پیگیری و کارهای امروز" },
  { id: "workspace", label: "میزکار و تنظیمات" },
];

const HELP_TUTORIALS: HelpTutorial[] = [
  {
    id: "1",
    title: "چگونه اولین مشتری را ثبت کنیم؟",
    categoryId: "customers",
    categoryLabel: "مشتریان",
    typeLabel: "آموزش کوتاه",
    duration: "۸:۱۲",
    imageSrc: "/images/public/features/feature-step-1.webp",
    imageAlt: "ثبت اولین مشتری",
  },
  {
    id: "2",
    title: "ساخت فرصت فروش در کمتر از ۱ دقیقه",
    categoryId: "sales",
    categoryLabel: "فرصت‌های فروش",
    typeLabel: "آموزش کوتاه",
    duration: "۵:۴۰",
    imageSrc: "/images/public/home/sale-roadmap/sales-opp.webp",
    imageAlt: "ساخت فرصت فروش",
  },
  {
    id: "3",
    title: "مسیر مشتری از فرصت فروش تا تبدیل به پروژه",
    categoryId: "projects",
    categoryLabel: "پروژه‌ها و سفارش‌ها",
    typeLabel: "آموزش کوتاه",
    duration: "۹:۱۸",
    imageSrc: "/images/public/features/feature-step-3.webp",
    imageAlt: "تبدیل فرصت فروش به پروژه",
  },
  {
    id: "4",
    title: "ساخت و ارسال پیش‌فاکتور برای مشتریان",
    categoryId: "invoices",
    categoryLabel: "فاکتورها و قیمت‌گذاری",
    typeLabel: "آموزش کوتاه",
    duration: "۷:۰۵",
    imageSrc: "/images/public/home/sale-roadmap/project-performa.webp",
    imageAlt: "ساخت پیش‌فاکتور",
  },
  {
    id: "5",
    title: "مدیریت اعضای میزکار و دسترسی‌ها",
    categoryId: "workspace",
    categoryLabel: "میزکار و تنظیمات",
    typeLabel: "آموزش کوتاه",
    duration: "۶:۲۲",
    imageSrc: "/images/public/home/sale-roadmap/profile-info.webp",
    imageAlt: "مدیریت اعضای میزکار",
  },
  {
    id: "6",
    title: "برنامه‌ریزی پیگیری‌های روزانه",
    categoryId: "followups",
    categoryLabel: "پیگیری و کارهای امروز",
    typeLabel: "آموزش کوتاه",
    duration: "۴:۵۵",
    imageSrc: "/images/public/features/feature-step-2.webp",
    imageAlt: "پیگیری‌های روزانه",
  },
  {
    id: "7",
    title: "ویرایش و تکمیل پروفایل مشتری",
    categoryId: "customers",
    categoryLabel: "مشتریان",
    typeLabel: "آموزش کوتاه",
    duration: "۳:۴۸",
    imageSrc: "/images/public/features/feature-step-4.webp",
    imageAlt: "ویرایش پروفایل مشتری",
  },
  {
    id: "8",
    title: "تنظیم وضعیت‌های فرصت فروش",
    categoryId: "sales",
    categoryLabel: "فرصت‌های فروش",
    typeLabel: "آموزش کوتاه",
    duration: "۵:۱۰",
    imageSrc: "/images/public/features/feature-step-5.webp",
    imageAlt: "وضعیت‌های فرصت فروش",
  },
];

const TutorialCard = ({ tutorial }: { tutorial: HelpTutorial }) => (
  <article className="gap-12x group flex h-full cursor-pointer flex-col">
    <div className="rounded-12r relative aspect-204/250 w-full overflow-hidden">
      <Image
        src={tutorial.imageSrc}
        alt={tutorial.imageAlt}
        fill
        className="object-cover transition-transform duration-200 group-hover:scale-[1.07] "
        sizes="(max-width: 768px) 70vw, (max-width: 1280px) 30vw, 18vw"
      />
      <div className="absolute inset-0 flex items-center justify-center bg-black/40">
        <div className="bg-surface-defaultWhite p-8x motion rounded-full duration-200 ease-in group-hover:scale-[1.25]">
          <IconPlay />
        </div>
      </div>
      <span className="body-md text-font-inverse absolute bottom-3 left-3 drop-shadow">
        {tutorial.duration}
      </span>
    </div>
    <div className="gap-8x flex flex-col text-start">
      <h6 className="heading-b6 text-font-default line-clamp-2">
        {tutorial.title}
      </h6>
      <p className="body-base text-font-neutral">
        {tutorial.typeLabel}
        <span className="mx-4x" aria-hidden>
          -
        </span>
        {tutorial.categoryLabel}
      </p>
    </div>
  </article>
);

const syncSliderState = (
  slider: { track: { details: { rel: number; maxIdx: number } } },
  setCurrentPage: (page: number) => void,
  setDotCount: (count: number) => void,
) => {
  setCurrentPage(slider.track.details.rel);
  setDotCount(slider.track.details.maxIdx + 1);
};

const TutorialsSlider = ({ items }: { items: HelpTutorial[] }) => {
  const [currentPage, setCurrentPage] = useState(0);
  const [dotCount, setDotCount] = useState(1);
  const [sliderRef, instanceRef] = useKeenSlider<HTMLDivElement>(
    {
      rtl: true,
      slides: { perView: 1.35, spacing: 16 },
      breakpoints: {
        "(min-width: 640px)": {
          slides: { perView: 2.4, spacing: 16 },
        },
        "(min-width: 1024px)": {
          slides: { perView: 3.6, spacing: 16 },
        },
        "(min-width: 1280px)": {
          slides: { perView: 5.2, spacing: 16 },
        },
      },
      slideChanged: (slider) =>
        syncSliderState(slider, setCurrentPage, setDotCount),
      created: (slider) => syncSliderState(slider, setCurrentPage, setDotCount),
      updated: (slider) => syncSliderState(slider, setCurrentPage, setDotCount),
    },
    [resizeObserverPlugin],
  );

  if (items.length === 0) {
    return (
      <p className="body-base text-font-neutral py-32x text-center">
        آموزشی در این دسته وجود ندارد.
      </p>
    );
  }

  return (
    <div className="gap-16x flex w-full flex-col items-center">
      <div ref={sliderRef} dir="rtl" className="keen-slider w-full">
        {items.map((tutorial) => (
          <div key={tutorial.id} className="keen-slider__slide min-w-0">
            <TutorialCard tutorial={tutorial} />
          </div>
        ))}
      </div>

      {dotCount > 1 ? (
        <div className="gap-8x flex items-center">
          {Array.from({ length: dotCount }, (_, index) => (
            <button
              key={index}
              type="button"
              aria-label={`اسلاید ${index + 1}`}
              aria-current={index === currentPage}
              onClick={() => instanceRef.current?.moveToIdx(index)}
              className={cn(
                "h-2 cursor-pointer rounded-full transition-all duration-300",
                index === currentPage
                  ? "bg-primary-500 w-6"
                  : "bg-surface-brandMuted w-2",
              )}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
};

const HelpTabs = () => {
  const [tab, setTab] = useState<Key>("all");

  const tutorials = useMemo(() => {
    if (tab === "all") return HELP_TUTORIALS;
    return HELP_TUTORIALS.filter((item) => item.categoryId === tab);
  }, [tab]);

  return (
    <div className="gap-24x flex w-full min-w-0 flex-col">
      <RSegmentedTabs
        ariaLabel="دسته‌بندی آموزش‌ها"
        items={HELP_TABS}
        value={tab}
        onSelectChange={setTab}
        indicator
        className="min-w-0"
        tabListClassName="bg-surface-default p-8x gap-8x! no-scrollbar w-full min-w-0 flex-row! flex-nowrap! overflow-x-auto rounded-12r!"
        indicatorClassName="bg-primary-600 rounded-8r! border-0 shadow-none"
        tabClassName="body-base text-font-default px-16x py-8x flex-none 2xl:flex-1 rounded-8r! border-0 whitespace-nowrap hover:bg-transparent hover:text-font-brand data-[selected=true]:text-font-inverse data-[selected=true]:shadow-none data-[selected=true]:hover:text-font-inverse"
      />
      <StepTransition stepKey={tab}>
        <TutorialsSlider key={String(tab)} items={tutorials} />
      </StepTransition>
    </div>
  );
};

export default HelpTabs;
