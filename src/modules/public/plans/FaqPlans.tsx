import SectionTitle from "@/components/SectionTitle";
import { FaqService } from "@/SSRFetchs/faq.service";
import FaqItem from "st/components/Accordion/FaqItem";

const FaqPlans = async () => {
  const items = await FaqService.GetAll({
    displayLocation: "subscription",
  });
  if (!items.length) return null;

  return (
    <section className="home-section-x gap-40x py-48x lg:py-64x flex flex-col">
      <div className="gap-24x flex flex-col">
        <p className="heading-b6 text-font-brand">پرسش‌های متداول</p>
        <SectionTitle>سؤالی داری؟ از همین‌جا شروع کن.</SectionTitle>
        <p className="body-base">
          برای ما مهم است که هنگام استفاده از تابلویار، مسیر روشنی برای دریافت
          راهنمایی و مطرح کردن نیازهایت داشته باشی. موضوعت را با ما در میان
          بگذار تا بتوانیم بهتر راهنمایی‌ات کنیم.
        </p>
      </div>
      <div className="gap-16x flex flex-col">
        {items.map((it) => (
          <FaqItem key={it.id} title={it.question}>
            {it.answer}
          </FaqItem>
        ))}
      </div>
    </section>
  );
};

export default FaqPlans;
