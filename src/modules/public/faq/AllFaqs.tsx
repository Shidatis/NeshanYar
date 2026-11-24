"use client";
import SectionTitle from "@/components/SectionTitle";
import type { PublicFaq } from "@/SSRFetchs/faq.service";
import { IconMagnifer } from "icons";
import { useRef, useState } from "react";
import type { Key } from "react-aria-components";
import TextInput from "st/components/Form/TextInput";
import FaqItem from "st/components/Accordion/FaqItem";
import RSegmentedTabs from "st/components/Tab/RSegmentedTabs";
import FaqCategory from "./FaqCategory";
import { FAQ_CATEGORIES } from "@/constants/faq";

const categoryTabs = [
  { id: "all", label: "همه" },
  ...FAQ_CATEGORIES.map(({ id, label }) => ({ id, label })),
];

const normalize = (value: string) =>
  value
    .replace(/ي/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/[\u200c\s]+/g, " ")
    .trim()
    .toLowerCase();

const AllFaqs = ({ items }: { items: PublicFaq[] }) => {
  const [value, setValue] = useState("");
  const [tab, setTab] = useState<Key>("all");
  const listRef = useRef<HTMLElement>(null);

  const term = normalize(value);
  const faqs = items.filter(
    (faq) =>
      (tab === "all" || faq.category === tab) &&
      (!term || normalize(`${faq.question} ${faq.answer}`).includes(term)),
  );

  return (
    <>
      <FaqCategory
        onSelect={(id) => {
          setTab(id);
          listRef.current?.scrollIntoView();
        }}
      />
      <section ref={listRef} className="bg-surface-default py-48x lg:py-64x">
        <div className="home-section-x gap-40x flex flex-col">
          <div className="gap-24x flex flex-col">
            <p className="heading-b6 text-font-brand">سوالات متداول</p>
            <SectionTitle>همه سوالات متداول</SectionTitle>
            <p className="body-base">
              سؤالات پرتکرار را بر اساس موضوع دسته‌بندی کرده‌ایم تا سریع‌تر پاسخ
              موردنظرتان را پیدا کنید.
            </p>
          </div>
          <div className="gap-24x flex flex-col">
            <div className="gap-16x flex flex-col">
              <TextInput
                value={value}
                onChange={setValue}
                placeholder="جستجو در سوالات متداول"
                Right={<IconMagnifer className="text-font-neutral" />}
                size="sm"
                groupClassName="rounded-full"
              />
              <RSegmentedTabs
                ariaLabel="دسته‌بندی سوالات متداول"
                items={categoryTabs}
                value={tab}
                onSelectChange={setTab}
                indicator
                tabListClassName="border-border-subtle bg-surface-defaultWhite p-8x gap-16x! no-scrollbar w-full flex-row! justify-between overflow-x-auto rounded-full! border"
                indicatorClassName="bg-primary-600 rounded-full! border-0 shadow-none"
                tabClassName="seg-tab body-base text-font-default px-20x py-4x flex-none rounded-full! border-0 whitespace-nowrap  hover:bg-transparent hover:text-font-brand data-[selected=true]:text-font-inverse data-[selected=true]:shadow-none data-[selected=true]:hover:text-font-inverse"
              />
            </div>
            <div className="gap-16x flex flex-col">
              {faqs.length ? (
                faqs.map((faq) => (
                  <FaqItem key={faq.id} title={faq.question}>
                    {faq.answer}
                  </FaqItem>
                ))
              ) : (
                <p className="body-base text-font-neutral py-24x text-center">
                  {items.length
                    ? term
                      ? "سؤالی با این عبارت پیدا نشد."
                      : "در این دسته سؤالی برای نمایش وجود ندارد."
                    : "در حال حاضر سؤالی برای نمایش وجود ندارد."}
                </p>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default AllFaqs;
