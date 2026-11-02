"use client";
import SectionTitle from "@/components/SectionTitle";
import { IconMagnifer } from "icons";
import React, { useState } from "react";
import type { Key } from "react-aria-components";
import TextInput from "st/components/Form/TextInput";
import FaqItem from "st/components/Accordion/FaqItem";
import RSegmentedTabs from "st/components/Tab/RSegmentedTabs";
import { FAQ_CATEGORIES, FAQS } from "./faqData";

const FaqCategoryTabs = FAQ_CATEGORIES.map(({ id, label }) => ({ id, label }));

const normalize = (value: string) =>
  value
    .replace(/ي/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/[\u200c\s]+/g, " ")
    .trim()
    .toLowerCase();

const AllFaqs = () => {
  const [value, setValue] = useState("");
  const [tab, setTab] = useState<Key>(FaqCategoryTabs[0].id);

  const term = normalize(value);
  const faqs = FAQS.filter(
    (faq) =>
      faq.category === tab &&
      (!term || normalize(`${faq.title} ${faq.answer}`).includes(term)),
  );

  return (
    <section className="bg-surface-default py-48x lg:py-64x">
      <div className="home-section-x gap-40x flex flex-col">
        <div className="gap-24x flex flex-col">
          <h6 className="heading-b6 text-font-brand">سوالات متداول</h6>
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
              items={FaqCategoryTabs}
              value={tab}
              onSelectChange={setTab}
              indicator
              tabListClassName="border-border-subtle bg-surface-defaultWhite p-8x gap-16x! no-scrollbar w-full flex-row! justify-between overflow-x-auto rounded-full! border"
              indicatorClassName="bg-primary-500 rounded-full! border-0 shadow-none"
              tabClassName="body-base text-font-default px-20x py-4x flex-none rounded-full! border-0 whitespace-nowrap transition-colors hover:bg-transparent hover:text-font-brand data-[selected=true]:text-font-inverse data-[selected=true]:shadow-none data-[selected=true]:hover:text-font-inverse"
            />
          </div>
          <div className="gap-16x flex flex-col">
            {faqs.length ? (
              faqs.map((faq) => (
                <FaqItem key={faq.title} title={faq.title}>
                  {faq.answer}
                </FaqItem>
              ))
            ) : (
              <p className="body-base text-font-neutral py-24x text-center">
                سؤالی با این عبارت در این دسته پیدا نشد.
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default AllFaqs;
