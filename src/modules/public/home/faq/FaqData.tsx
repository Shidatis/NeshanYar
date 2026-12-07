import { FaqService } from "@/SSRFetchs/faq.service";
import FaqItem from "st/components/Accordion/FaqItem";

export const FaqDataSkeleton = () => (
  <div
    aria-label="در حال بارگذاری سوالات متداول"
    className="gap-8x flex flex-col"
  >
    {Array.from({ length: 4 }, (_, index) => (
      <div
        key={index}
        aria-hidden
        className="bg-surface-subtle rounded-16r h-16 w-full animate-pulse"
      />
    ))}
  </div>
);

const FaqData = async () => {
  const items = await FaqService.GetAll({ displayLocation: "home" });

  return (
    <div className="gap-8x flex flex-col">
      {items.map((item) => (
        <FaqItem key={item.id} title={item.question} defaultOpen>
          {item.answer}
        </FaqItem>
      ))}
    </div>
  );
};

export default FaqData;
