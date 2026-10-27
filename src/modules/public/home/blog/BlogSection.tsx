import { IconArrowLeft } from "icons";
import React from "react";
import Button from "st/components/Button";
import BlogCard from "./BlogCard";

const ARTICLES = [
  {
    title: "اصول طراحی کامپوننت‌های مقیاس‌پذیر در UI",
    description:
      "در این مقاله روش‌های استانداردسازی سیستم‌های طراحی و متغیرهای کلیدی بررسی می‌شوند.",
    category: "مقاله آموزشی",
    publishedAt: "۱۰ مرداد ۱۴۰۵",
    readingTime: "۵ دقیقه مطالعه",
    author: "ادمین",
  },
  {
    title: "چطور پیگیری مشتری را به یک عادت تبدیل کنیم؟",
    description:
      "با چند روش ساده، پیگیری‌ها را منظم کن و فرصت‌های فروش را از دست نده.",
    category: "مدیریت فروش",
    publishedAt: "۶ مرداد ۱۴۰۵",
    readingTime: "۶ دقیقه مطالعه",
    author: "ادمین",
  },
  {
    title: "از فرصت فروش تا تحویل سفارش",
    description:
      "یک مسیر روشن برای مدیریت مشتری، پیش‌فاکتور و پروژه‌های در حال اجرا بساز.",
    category: "راهنمای کاربردی",
    publishedAt: "۲ مرداد ۱۴۰۵",
    readingTime: "۴ دقیقه مطالعه",
    author: "ادمین",
  },
  {
    title: "گزارش فروش چطور به تصمیم‌گیری بهتر کمک می‌کند؟",
    description:
      "با بررسی منظم داده‌های فروش، فرصت‌ها و بخش‌هایی را که نیاز به توجه بیشتری دارند شناسایی کن.",
    category: "مدیریت کسب‌وکار",
    publishedAt: "۳۰ تیر ۱۴۰۵",
    readingTime: "۷ دقیقه مطالعه",
    author: "ادمین",
  },
] as const;

const BlogSection = () => {
  return (
    <section className="home-screen bg-surface-default">
      <div className="home-section-x gap-16x py-40x lg:py-64x flex flex-col justify-center">
        <h6 className="heading-6 text-font-brand">مقالات</h6>
        <div className="gap-16x flex w-full flex-col md:flex-row md:items-end">
          <div className="gap-24x flex grow flex-col">
            <div className="gap-8x flex flex-col">
              <h5 className="heading-b5">
                راهنما و مقالات مربوط به تابلوسازی و مدیریت کسب‌وکار{" "}
              </h5>
              <div className="from-primary-500 to-primary-700 h-[6px] w-10 rounded-full bg-linear-to-r" />
            </div>
            <p className="body-base max-w-md">
              تجربیات عملی، روش‌های بهینه‌سازی فروش و راهکارهای مدیریت بهتر
              مشتریان برای تابلوسازان.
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
        <div className="gap-16x 3xl:grid-cols-4 3xl:[&>*:nth-child(n+4)]:flex auto-cols-[300px] grid-flow-col overflow-x-auto pb-4 max-lg:grid lg:grid lg:auto-cols-auto lg:grid-flow-row lg:grid-cols-3 lg:overflow-visible lg:[&>*:nth-child(n+4)]:hidden">
          {ARTICLES.map((article) => (
            <BlogCard
              key={article.title}
              {...article}
              imageSrc="/images/public/home/blog/component-design.png"
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default BlogSection;
