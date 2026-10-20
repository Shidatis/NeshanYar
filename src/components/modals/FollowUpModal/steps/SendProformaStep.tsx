import type { SalesOpStage } from "@/modules/dashboard/opportunity/opportunity.types";
import Button from "st/components/Button";
import { cn } from "st/utils/utils";
import { StageBadge, StepFooter } from "../FollowUpModalParts";

const choiceClassName = (isSelected: boolean) =>
  cn(
    "rounded-12r focus-ring cursor-pointer border transition-colors",
    isSelected
      ? "border-border-brand bg-surface-brandSubtle"
      : "border-border-subtle bg-surface-default hover:border-border-strong",
  );

type Props = {
  stage?: SalesOpStage;
  phone?: string;
  onChangePhone: () => void;
  onShare: () => void;
  onSend: () => void;
  onBack: () => void;
  isSubmitting: boolean;
};

/** انتخاب پیام‌رسان یا پیامک برای ارسال پیش‌فاکتور */
const SendProformaStep = ({
  stage,
  phone,
  onChangePhone,
  onShare,
  onSend,
  onBack,
  isSubmitting,
}: Props) => (
  <div className="gap-24x flex flex-col">
    <StageBadge stage={stage} />

    <div className="gap-12x flex flex-col">
      <p className="heading-b6 text-font-default">اشتراک‌گذاری پیش‌فاکتور</p>
      <Button
        color="primary"
        variant="outlined"
        className="w-full"
        onPress={onShare}
        isPending={isSubmitting}
      >
        اشتراک‌گذاری در شبکه‌های اجتماعی
      </Button>
    </div>

    <div className="gap-12x flex flex-col">
      <p className="heading-b6 text-font-default">ارسال از طریق پیامک</p>
      <div
        className={cn(
          choiceClassName(false),
          "p-16x gap-8x cursor-default flex flex-col text-start",
        )}
      >
        <span className="heading-b6 text-font-default">
          شماره تماس ذخیره شده
        </span>
        {phone && <span className="body-base text-font-neutral">{phone}</span>}
      </div>
      <Button color="ghost" className="w-full" onPress={onChangePhone}>
        تغییر شماره تماس
      </Button>
    </div>

    <StepFooter onBack={onBack}>
      <Button className="w-full" onPress={onSend} isPending={isSubmitting}>
        ارسال پیش‌فاکتور
      </Button>
    </StepFooter>
  </div>
);

export default SendProformaStep;
