import SectionTitle from "@/components/SectionTitle";
import FaqItem from "st/components/Accordion/FaqItem";

const items = [
  {
    title: "کدام پلن برای کارگاه من مناسب‌تر است؟",
    answer: "هرچقدر پول بدی همونقدر آش میخوری",
  },
  {
    title: "آیا می‌توانم بعداً اشتراک خود را ارتقا دهم؟",
    answer: "نه",
  },
  {
    title: "اشتراک چه زمانی فعال می‌شود؟",
    answer: "4800 تا 7200 ساعت بعد از خرید",
  },
  {
    title: "اگر اشتراک من تمام شود، اطلاعاتم چه می‌شود؟",
    answer: "خودت چی فکر میکنی؟",
  },
  {
    title: "آیا امکان لغو اشتراک و بازپرداخت وجه وجود دارد؟",
    answer: "یک درصد فکر کن پولتو پس بدیم",
  },
];

const FaqPlans = () => {
  return (
    <section className="home-section-x gap-40x py-48x lg:py-64x flex flex-col">
      <div className="gap-24x flex flex-col">
        <h6 className="heading-b6 text-font-brand">پرسش‌های متداول</h6>
        <SectionTitle>سؤالی داری؟ از همین‌جا شروع کن.</SectionTitle>
        <p className="body-base">
          برای ما مهم است که هنگام استفاده از تابلویار، مسیر روشنی برای دریافت
          راهنمایی و مطرح کردن نیازهایت داشته باشی. موضوعت را با ما در میان
          بگذار تا بتوانیم بهتر راهنمایی‌ات کنیم.
        </p>
      </div>
      <div className="gap-16x flex flex-col">
        {items.map((it, ix) => (
          <FaqItem key={it.title + ix} title={it.title}>
            {it.answer}
          </FaqItem>
        ))}
      </div>
    </section>
  );
};

export default FaqPlans;
