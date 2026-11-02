import AllFaqs from "@/modules/public/faq/AllFaqs";
import FaqCategory from "@/modules/public/faq/FaqCategory";
import FaqHero from "@/modules/public/faq/FaqHero";
import React from "react";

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
