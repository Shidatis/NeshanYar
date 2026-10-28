import SectionTitle from "@/components/SectionTitle";
import React from "react";
import { cn } from "tailwind-variants";

const ResponseHoursContact = () => {
  return (
    <section className="py-40x lg:py-96x gap-40x home-section-x flex flex-col lg:flex-row">
      <div className="gap-24x flex basis-1/2 flex-col">
        <h6 className="heading-b6 text-font-brand">ساعات پاسخگویی</h6>
        <SectionTitle>چه زمانی پاسخ‌گوی شما هستیم؟</SectionTitle>
        <p className="body-base">
          تیم تابلویار در روزهای کاری درخواست‌های ثبت‌شده را بررسی می‌کند. زمان
          پاسخ‌گویی به نوع درخواست و میزان بررسی موردنیاز بستگی دارد.
        </p>
      </div>
      <div className="gap-16x grid basis-1/2 grid-cols-2">
        <Card title="ساعت پاسخ‌گویی" desc="۹:۰۰ الی ۱۷:۰۰" className="" />
        <Card title="روزهای پاسخ‌گویی" desc="شنبه تا چهارشنبه" className="" />
        <Card
          title="روزهای تعطیل رسمی"
          desc="خارج از ساعات پاسخ‌گویی"
          className="col-span-2"
        />
      </div>
    </section>
  );
};

const Card = ({ title, desc, className }) => (
  <div
    className={cn(
      "bg-surface-brandSubtle rounded-8r p-16x gap-16x flex flex-col items-center justify-center",
      className,
    )}
  >
    <h6 className="text-font-neutral heading-6">{title}</h6>
    <p className="body-base">{desc}</p>
  </div>
);

export default ResponseHoursContact;
