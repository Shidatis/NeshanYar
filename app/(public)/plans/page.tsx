import ComparePlans from "@/modules/public/plans/ComparePlans";
import FaqPlans from "@/modules/public/plans/FaqPlans";
import PlansHero from "@/modules/public/plans/PlansHero";
import SelectPlan from "@/modules/public/plans/SelectPlan";
import React from "react";
import { publicMetadata } from "@/constants/publicSeo";

export const metadata = publicMetadata({
  title: "تعرفه‌ها و اشتراک",
  description:
    "پلن‌های اشتراک تابلویار را مقایسه کن و مناسب‌ترین اشتراک ماهانه، سه‌ماهه، شش‌ماهه یا سالانه را برای کسب‌وکارت انتخاب کن.",
  path: "/plans",
});

const page = () => {
  return (
    <main className="w-full">
      <PlansHero />
      <SelectPlan />
      {/* <ComparePlans /> */}
      <FaqPlans />
    </main>
  );
};

export default page;
