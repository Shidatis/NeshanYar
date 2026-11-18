import { IconArrowLeft } from "icons";
import { Suspense } from "react";
import Button from "st/components/Button";
import SectionTitle from "@/components/SectionTitle";
import Link from "next/link";
import { AllTab } from "st/constants/tabular";
import BlogData, { BlogDataSkeleton } from "./BlogData";

const BlogSection = () => {
  return (
    <section className="home-screen bg-surface-default">
      <div className="home-section-x gap-16x py-40x lg:py-64x flex flex-col justify-center">
        <p className="heading-6 text-font-brand">مقالات</p>
        <div className="gap-16x flex w-full flex-col md:flex-row md:items-end">
          <div className="gap-24x flex grow flex-col">
            <SectionTitle reveal>
              راهنما و مقالات مربوط به تابلوسازی و مدیریت کسب‌وکار{" "}
            </SectionTitle>
            <p className="body-base max-w-md">
              تجربیات عملی، روش‌های بهینه‌سازی فروش و راهکارهای مدیریت بهتر
              مشتریان برای تابلوسازان.
            </p>
          </div>
          <Link href={AllTab.blog.link}>
            <Button
              color="ghost"
              iconLeft={<IconArrowLeft />}
              variant="outlined"
              className="w-full md:w-auto"
              shape="rounded"
            >
              مشاهده همه مقالات
            </Button>
          </Link>
        </div>
        <Suspense fallback={<BlogDataSkeleton />}>
          <BlogData />
        </Suspense>
      </div>
    </section>
  );
};

export default BlogSection;
