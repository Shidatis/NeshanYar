import SectionTitle from "@/components/SectionTitle";
import PlanCard from "../home/pricing/PlanCard";
import { PLANS } from "../home/pricing/plans";

const SelectPlan = () => {
  return (
    <section className="py-48x lg:py-64x before:from-primary-200 before:to-primary-50 relative before:absolute before:inset-x-0 before:top-0 before:h-px before:bg-linear-to-l">
      <div className="gap-40x home-section-x flex flex-col items-center">
        <SectionTitle className="items-center text-center">
          مدل اشتراک مورد نظر خود را انتخاب کنید
        </SectionTitle>
        <div
          data-reveal="pricing"
          className="gap-16x flex w-full flex-col justify-center md:flex-row"
        >
          {PLANS.map((plan) => (
            <PlanCard
              key={plan.title}
              title={plan.title}
              description={plan.description}
              price={plan.price}
              originalPrice={plan.originalPrice}
              discountPercent={plan.discountPercent}
              periodLabel="ماهانه"
              features={plan.features}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default SelectPlan;
