import SectionTitle from "@/components/SectionTitle";
import React from "react";
import FaqItem from "st/components/Accordion/FaqItem";

const items = [
  {
    title: "چطور می‌توانم مشکل فنی خودم را گزارش کنم؟",
    answer: "مشکل فنی داری باید بری مکانیکی اینجا مشکل فنی حل نمیکنیم",
  },
  {
    title: "چطور پیشنهاد خودم را برای بهبود تابلویار ارسال کنم؟",
    answer: "پیشنهادات خود درون کاغذ نوشته و بوسیله کفتر ارسال نمایید",
  },
  {
    title: "بعد از ارسال پیام، چطور درخواست خودم را پیگیری کنم؟",
    answer: "چیشو میخوای پیگیری کنی؟",
  },
  {
    title: "برای آشنایی با امکانات تابلویار باید با پشتیبانی تماس بگیرم؟",
    answer: "بله ولی اول باید شماره تماسشو پیدا کنی",
  },
];

const ContactFaqs = () => {
  return (
    <section className="bg-surface-default py-40x lg:py-96x">
      <div className="home-section-x gap-40x flex flex-col">
        <div className="gap-24x flex flex-col">
          <h6 className="heading-b6 text-font-brand">پرسش‌های متداول</h6>
          <SectionTitle>سؤالی داری؟ از همین‌جا شروع کن.</SectionTitle>
          <p className="body-base">
            برای ما مهم است که هنگام استفاده از نشانیار، مسیر روشنی برای دریافت
            راهنمایی و مطرح کردن نیازهایت داشته باشی. موضوعت را با ما در میان
            بگذار تا بتوانیم بهتر راهنمایی‌ات کنیم.
          </p>
        </div>
        <div className="gap-24x flex flex-col">
          {items.map((it, ix) => (
            <FaqItem key={it.title + ix} title={it.title}>
              {it.answer}
            </FaqItem>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ContactFaqs;
