"use client";

import { IconChatLine } from "icons";
import SendSmsForm from "./SendSmsForm";
import SmsCampaigns from "./SmsCampaigns";
import SmsPanelStats from "./SmsPanelStats";

const SmsPanel = () => {
  return (
    <div className="gap-16x p-16x grid min-w-0">
      <div className="gap-8x flex flex-col">
        <div className="gap-8x flex items-center">
          <IconChatLine className=" shrink-0" color="" />
          <h5 className="heading-b5">پنل پیامکی</h5>
        </div>
        <p className="body-base">
          ارسال هدفمند پیامک به مشتریان و پیگیری نتیجه، در همان مسیر کاری
          تابلویار.
        </p>
      </div>
      <SmsPanelStats />
      <SendSmsForm />
      <SmsCampaigns />
    </div>
  );
};

export default SmsPanel;
