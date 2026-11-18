import React from "react";
import FaqItem from "st/components/Accordion/FaqItem";

const FrequentlyAskedQuestions = () => {
  return (
    <div className="bg-surface-default rounded-16r p-24x gap-24x flex flex-col">
      <div className="gap-8x flex flex-col">
        <h5 className="heading-b5">پرسش‌های پرکاربرد</h5>
        <p className="body-base">پاسخ‌های کوتاه و سریع به سوالات شما</p>
      </div>
      <div className="gap-8x flex flex-col">
        <FaqItem title={"چطور فرصت فروش را به پروژه تبدیل کنم؟"}>
          چطور فرصت فروش را به پروژه تبدیل کنم؟
        </FaqItem>
        <FaqItem title={"چطور فرصت فروش را به پروژه تبدیل کنم؟"}>
          چطور فرصت فروش را به پروژه تبدیل کنم؟
        </FaqItem>
        <FaqItem title={"چطور فرصت فروش را به پروژه تبدیل کنم؟"}>
          چطور فرصت فروش را به پروژه تبدیل کنم؟
        </FaqItem>
      </div>
    </div>
  );
};

export default FrequentlyAskedQuestions;
