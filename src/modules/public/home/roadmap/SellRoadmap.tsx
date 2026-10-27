import { IconArrowLeft } from "icons";
import React from "react";
import Button from "st/components/Button";
import TemplateCard from "./TemplateCard";

const items = [
  {
    title: "مشتریان و سوابق تعاملات",
    description:
      "اطلاعات تماس، یادداشت‌ها، تاریخچه ارتباطات و فرصت‌های مرتبط با هر مشتری را یک‌جا مشاهده کن.",
    imageurl: "/images/public/home/sale-roadmap/profile-info.webp",
  },
  {
    title: "فرصت‌های فروش و پیگیری‌ها",
    description:
      "مراحل فروش، وضعیت مذاکره و اقدام بعدی هر فرصت را بررسی کن و هیچ مشتری را بدون برنامه رها نکن.",
    imageurl: "/images/public/home/sale-roadmap/sales-opp.webp",
  },
  {
    title: "پروژه‌ها و پیش‌فاکتورها",
    description:
      "پروژه‌های تبدیل‌شده از فرصت‌های فروش و پیش‌فاکتورهای مرتبط را در مسیر کاری خود دنبال کن.",
    imageurl: "/images/public/home/sale-roadmap/project-performa.webp",
  },
];

const SellRoadmap = () => {
  return (
    <section className="home-screen bg-surface-default py-40x lg:py-64x">
      <div className="home-section-x gap-40x flex flex-col">
        <h6 className="heading-b6 text-font-brand">همه‌چیز سر جای خودش</h6>
        <div className="gap-16x flex w-full flex-col md:flex-row md:items-end">
          <div className="gap-24x flex grow flex-col">
            <div className="gap-8x flex flex-col">
              <h5 className="heading-b5">
                تمام مسیر فروش و اجرای سفارش، یک‌جا
              </h5>
              <div className="from-primary-500 to-primary-700 h-[6px] w-10 rounded-full bg-linear-to-r" />
            </div>
            <p className="body-base max-w-md">
              تابلویار کمک می‌کند ارتباط بین مشتری، فرصت فروش و پروژه را حفظ کنی
              و برای هر مرحله، دید روشن‌تری داشته باشی.
            </p>
          </div>
          <Button
            color="ghost"
            iconLeft={<IconArrowLeft />}
            variant="outlined"
            className="w-full md:w-auto"
            shape="rounded"
          >
            مشاهده همه امکانات
          </Button>
        </div>
        <div className="gap-16x flex flex-col md:flex-row">
          {items.map((item, index) => (
            <TemplateCard
              key={index}
              imageurl={item.imageurl}
              title={item.title}
              description={item.description}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default SellRoadmap;
