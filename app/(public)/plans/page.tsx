import ComparePlans from "@/modules/public/plans/ComparePlans";
import FaqPlans from "@/modules/public/plans/FaqPlans";
import PlansHero from "@/modules/public/plans/PlansHero";
import SelectPlan from "@/modules/public/plans/SelectPlan";
import React from "react";

const page = () => {
  return (
    <main className="w-full">
      <PlansHero />
      <SelectPlan />
      <ComparePlans />
      <FaqPlans />
    </main>
  );
};

export default page;
