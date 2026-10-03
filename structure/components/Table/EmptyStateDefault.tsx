import { cn } from "st/utils/utils";
// import { IconIcInfoCircle } from "icons";
import React, { useMemo } from "react";
import { tv } from "tailwind-variants";
import Inline from "./DataStates/Inline";
import Card from "./DataStates/Card";

const emptyStateDefaultVariants = tv({
  base: " rounded-16r p-32x flex flex-col gap-24x",
  variants: {
    appearance: {
      flat: "",
      outline: "border border-border-subtle",
      shadow: "shadow-md",
    },
    backgroundColor: {
      white: "bg-surface-defaultWhite",
      neutral: "bg-surface-default",
    },
  },
});
interface IEmptyStateDefaultProps {
  layout?: "card" | "inline";
  className?: string;
  appearance?: "flat" | "outline" | "shadow";
  backgroundColor?: "white" | "neutral";
  status?: "empty" | "error" | "success";
  section?: string;
  button1?: React.ReactNode;
  button2?: React.ReactNode;
  title?: string;
  description?: string;
  hasLogo?: boolean;
}

const EmptyStateDefault: React.FC<IEmptyStateDefaultProps> = ({
  layout = "card",
  title,
  description,
  section = "",
  className,
  appearance = "flat",
  backgroundColor = "white",
  status = "empty",
  button1,
  button2,
}) => {
  const stateTitle = useMemo(() => {
    switch (status) {
    case "empty":
      return "اطلاعاتی برای نمایش وجود ندارد.";
    case "error":
      return "خطا در برقراری ارتباط با سرور";
    case "success":
      return "تراکنش با موفقیت انجام شد.";
    default:
      break;
    }
  }, [status]);
  const stateDescription = useMemo(() => {
    switch (status) {
    case "empty":
      return "شما هنوز هیچ داده‌ای ثبت نکرده‌اید یا فیلترهای جستجوی شما نتیجه‌ای در بر نداشتند.";
    case "error":
      return "متاسفانه در پردازش درخواست شما مشکلی رخ داده است. لطفاً اتصال اینترنت خود را بررسی کرده و مجدداً تلاش کنید.";
    case "success":
      return "اطلاعات شما با موفقیت در سیستم به ثبت رسید و ایمیل تاییدیه برای شما ارسال گردید.";
    default:
      break;
    }
  }, [status]);
  return (
    <div
      className={cn(
        emptyStateDefaultVariants({ appearance, backgroundColor }),
        "animate-in fade-in duration-300",
        className,
      )}
    >
      <h5 className="heading-b5 text-font-defaultBlack">
        {status === "empty" ? section : undefined}
      </h5>
      {layout === "card" ? (
        <Card
          title={title || stateTitle}
          description={description || stateDescription}
          type={status}
          Button1={button1}
          Button2={button2}
        />
      ) : (
        <Inline
          title={title || stateTitle}
          description={description || stateDescription}
          type={status}
          Button1={button1}
          Button2={button2}
        />
      )}
    </div>
  );
};

export default EmptyStateDefault;
