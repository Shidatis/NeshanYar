import AllFaqs from "@/modules/public/faq/AllFaqs";
import FaqCategory from "@/modules/public/faq/FaqCategory";
import FaqHero from "@/modules/public/faq/FaqHero";
import React from "react";
import { publicMetadata } from "@/constants/publicSeo";

export const metadata = publicMetadata({
  title: "سوالات متداول",
  description:
    "پاسخ سؤال‌های متداول درباره تابلویار، امکانات، مدیریت مشتریان، فرصت‌های فروش، اشتراک و پشتیبانی.",
  path: "/faq",
});

const page = () => {
  return (
    <main className="w-full">
      <FaqHero />
      <FaqCategory />
      <AllFaqs />
    </main>
  );
};

export default page;
