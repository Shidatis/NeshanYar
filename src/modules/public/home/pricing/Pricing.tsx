import SectionTitle from "@/components/SectionTitle";
import PlanCard from "./PlanCard";
import { PLANS } from "./plans";

const Pricing = () => {
  return (
    <section id="pricing" className="bg-surface-default py-40x scroll-mt-24">
      <div className="home-section-x gap-40x flex flex-col">
        <div className="gap-40x flex flex-col">
          <p className="text-font-brand heading-b6">تعرفه‌ها و اشتراک</p>
          <div className="gap-24x flex flex-col">
            <SectionTitle reveal>
              پلن متناسب با نیاز کسب‌وکارت انتخاب کن
            </SectionTitle>
            <p className="body-base">
              امکانات و محدودیت‌های هر اشتراک را مقایسه کن و متناسب با شیوه کار
              و نیازهای کارگاهت تصمیم بگیر.
            </p>
          </div>
        </div>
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

export default Pricing;
