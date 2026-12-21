import { FaqService } from "@/SSRFetchs/faq.service";
import FaqItem from "st/components/Accordion/FaqItem";

const FrequentlyAskedQuestions = async () => {
  const items = await FaqService.GetAll({ displayLocation: "help_center" });
  if (!items.length) return null;

  return (
    <div className="bg-surface-default rounded-16r p-24x gap-24x flex flex-col">
      <div className="gap-8x flex flex-col">
        <h5 className="heading-b5">پرسش‌های پرکاربرد</h5>
        <p className="body-base">پاسخ‌های کوتاه و سریع به سوالات شما</p>
      </div>
      <div className="gap-8x flex flex-col">
        {items.map(({ id, question, answer }) => (
          <FaqItem key={id} title={question}>
            {answer}
          </FaqItem>
        ))}
      </div>
    </div>
  );
};

export default FrequentlyAskedQuestions;
