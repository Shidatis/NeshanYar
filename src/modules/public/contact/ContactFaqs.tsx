import SectionTitle from "@/components/SectionTitle";
import { FaqService } from "@/SSRFetchs/faq.service";
import FaqItem from "st/components/Accordion/FaqItem";

const ContactFaqs = async () => {
  const items = await FaqService.GetAll({
    displayLocation: "contact_us",
  });
  if (!items.length) return null;

  return (
    <section className="bg-surface-default py-40x lg:py-96x">
      <div className="home-section-x gap-40x flex flex-col">
        <div className="gap-24x flex flex-col">
          <p className="heading-b6 text-font-brand">پرسش‌های متداول</p>
          <SectionTitle>سؤالی داری؟ از همین‌جا شروع کن.</SectionTitle>
          <p className="body-base">
            برای ما مهم است که هنگام استفاده از تابلویار، مسیر روشنی برای دریافت
            راهنمایی و مطرح کردن نیازهایت داشته باشی. موضوعت را با ما در میان
            بگذار تا بتوانیم بهتر راهنمایی‌ات کنیم.
          </p>
        </div>
        <div className="gap-24x flex flex-col">
          {items.map((it) => (
            <FaqItem key={it.id} title={it.question}>
              {it.answer}
            </FaqItem>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ContactFaqs;
