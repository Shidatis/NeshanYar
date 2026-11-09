import SectionTitle from "@/components/SectionTitle";
import { IconArrowLeft } from "icons";
import React from "react";
import Button from "st/components/Button";
import { cn } from "st/utils/utils";
import { FAQ_CATEGORIES } from "./faqData";

const items = FAQ_CATEGORIES;

const FaqCategory = () => {
  return (
    <section className="py-48x lg:py-64x home-section-x gap-40x flex flex-col">
      <SectionTitle>دسته‌بندی سؤالات</SectionTitle>
      <div className="gap-16x grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
        {items.map((it, ix) => (
          <div
            key={it.label + ix}
            className={cn(
              "py-24x px-16x gap-16x bg-surface-default rounded-8r flex flex-col justify-between",
              ix === 3 && "md:col-span-[1.5] lg:col-span-1",
              ix === 4 && "col-span-2 md:col-span-[1.5] lg:col-span-1",
            )}
          >
            <div className="gap-8x flex flex-col">
              <h3 className="heading-b6">{it.label}</h3>
              <p className="body-base">{it.desc}</p>
            </div>
            <Button
              iconLeft={<IconArrowLeft className="rotate-135" />}
              aria-label="faq-category-link"
              shape="rounded"
              color="ghost"
              variant="outlined"
              className="w-fit"
            />
          </div>
        ))}
      </div>
    </section>
  );
};

export default FaqCategory;
