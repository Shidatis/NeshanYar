import type { SalesOpStage } from "@/modules/dashboard/opportunity/opportunity.types";
import {
  IconBale,
  IconEitta,
  IconRubika,
  IconTelegram,
  IconWhatsapp,
} from "icons";
import type { ReactNode } from "react";
import Button from "st/components/Button";
import { cn } from "st/utils/utils";
import { StageBadge, StepFooter } from "../FollowUpModalParts";
import { SEND_CHANNEL_LABELS } from "../followUpModal.constants";
import type { ProformaSendChannel } from "../followUpModal.types";

const MESSENGERS: { id: ProformaSendChannel; icon: ReactNode }[] = [
  { id: "bale", icon: <IconBale width={51} height={20} /> },
  { id: "rubika", icon: <IconRubika width={47} height={20} /> },
  { id: "telegram", icon: <IconTelegram /> },
  { id: "eitaa", icon: <IconEitta width={24} height={25} /> },
  { id: "whatsapp", icon: <IconWhatsapp /> },
];

const choiceClassName = (isSelected: boolean) =>
  cn(
    "rounded-12r focus-ring cursor-pointer border transition-colors",
    isSelected
      ? "border-border-brand bg-surface-brandSubtle"
      : "border-border-subtle bg-surface-default hover:border-border-strong",
  );

type Props = {
  stage: SalesOpStage;
  phone: string;
  channel: ProformaSendChannel;
  onChannelChange: (channel: ProformaSendChannel) => void;
  onChangePhone: () => void;
  onSend: () => void;
  onBack: () => void;
};

/** انتخاب پیام‌رسان یا پیامک برای ارسال پیش‌فاکتور */
const SendProformaStep = ({
  stage,
  phone,
  channel,
  onChannelChange,
  onChangePhone,
  onSend,
  onBack,
}: Props) => (
  <div className="gap-24x flex flex-col">
    <StageBadge stage={stage} />

    <div className="gap-12x flex flex-col">
      <p className="heading-b6 text-font-default">
        ارسال در پیام‌رسان‌ها ( پیام‌رسان مورد نظر را از لیست زیر انتخاب کنید )
      </p>
      <div className="gap-8x flex flex-wrap md:grid md:grid-cols-5">
        {MESSENGERS.map((messenger) => (
          <button
            key={messenger.id}
            type="button"
            aria-label={SEND_CHANNEL_LABELS[messenger.id]}
            aria-pressed={channel === messenger.id}
            onClick={() => onChannelChange(messenger.id)}
            className={cn(
              choiceClassName(channel === messenger.id),
              "flex size-14 items-center justify-center *:h-auto *:max-w-[75%] md:aspect-square md:size-auto",
            )}
          >
            {messenger.icon}
          </button>
        ))}
      </div>
    </div>

    <div className="gap-12x flex flex-col">
      <p className="heading-b6 text-font-default">ارسال از طریق پیامک</p>
      <button
        type="button"
        aria-pressed={channel === "sms"}
        onClick={() => onChannelChange("sms")}
        className={cn(
          choiceClassName(channel === "sms"),
          "p-16x gap-8x flex flex-col text-start",
        )}
      >
        <span className="heading-b6 text-font-default">
          شماره تماس ذخیره شده
        </span>
        <span className="body-base text-font-neutral">{phone}</span>
      </button>
      <Button color="ghost" className="w-full" onPress={onChangePhone}>
        تغییر شماره تماس
      </Button>
    </div>

    <StepFooter onBack={onBack}>
      <Button className="w-full" onPress={onSend}>
        ارسال پیش‌فاکتور
      </Button>
    </StepFooter>
  </div>
);

export default SendProformaStep;
