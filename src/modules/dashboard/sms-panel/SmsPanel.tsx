"use client";

import { IconChatLine } from "icons";
import { useEffect, useRef, useState } from "react";
import { useModalRef } from "st/hooks/ModalRef";
import SendSmsForm from "./SendSmsForm";
import SmsCampaigns from "./SmsCampaigns";
import SmsPanelStats from "./SmsPanelStats";
import SmsSendingModal, { type SmsSendingPayload } from "./SmsSendingModal";
import {
  MOCK_SMS_CAMPAIGNS,
  MOCK_SMS_PRICE_PER_RECIPIENT,
} from "./smsPanel.mock";
import type {
  SmsCampaign,
  SmsCampaignDraft,
  SmsCampaignStatus,
  SmsSendResult,
} from "./smsCampaign.types";

/** مدت شبیه‌سازی ارسال تا اتصال API */
const MOCK_SEND_DURATION_MS = 2500;

type PendingSend = {
  timer: ReturnType<typeof setTimeout>;
  resolve: (result: SmsSendResult) => void;
};

const SmsPanel = () => {
  const sendingRef = useModalRef();
  const [campaigns, setCampaigns] = useState<SmsCampaign[]>(MOCK_SMS_CAMPAIGNS);
  const pendingSendsRef = useRef(new Map<string, PendingSend>());

  useEffect(() => {
    const pendingSends = pendingSendsRef.current;
    return () => pendingSends.forEach(({ timer }) => clearTimeout(timer));
  }, []);

  const addCampaign = (
    { scheduledAt, ...draft }: SmsCampaignDraft,
    status: SmsCampaignStatus,
  ) => {
    const campaign: SmsCampaign = {
      ...draft,
      id: `campaign-${Date.now()}`,
      createdAt: new Date().toISOString(),
      sentAt: scheduledAt ?? null,
      status,
      cost: draft.audienceCount * MOCK_SMS_PRICE_PER_RECIPIENT,
    };
    setCampaigns((prev) => [campaign, ...prev]);
    return campaign;
  };

  const finishSend = (campaignId: string, result: SmsSendResult) => {
    const pending = pendingSendsRef.current.get(campaignId);
    if (!pending) return;
    clearTimeout(pending.timer);
    pendingSendsRef.current.delete(campaignId);
    setCampaigns((prev) =>
      prev.map((campaign) =>
        campaign.id === campaignId
          ? {
              ...campaign,
              status: result,
              sentAt: result === "completed" ? new Date().toISOString() : null,
            }
          : campaign,
      ),
    );
    pending.resolve(result);
  };

  /** The row shows «در حال ارسال» until the mock send completes or is canceled. */
  const sendNow = (draft: SmsCampaignDraft) =>
    new Promise<SmsSendResult>((resolve) => {
      const { id } = addCampaign(draft, "sending");
      const timer = setTimeout(
        () => finishSend(id, "completed"),
        MOCK_SEND_DURATION_MS,
      );
      pendingSendsRef.current.set(id, { timer, resolve });
      const payload: SmsSendingPayload = { campaignId: id };
      sendingRef.current?.open(payload);
    });

  const schedule = (draft: SmsCampaignDraft) => {
    addCampaign(draft, "scheduled");
  };

  return (
    <div className="gap-16x p-16x grid min-w-0">
      <div className="gap-8x flex flex-col">
        <div className="gap-8x flex items-center">
          <IconChatLine className="text-font-brand shrink-0" color="" />
          <h5 className="heading-b5">پنل پیامکی</h5>
        </div>
        <p className="body-base">
          ارسال هدفمند پیامک به مشتریان و پیگیری نتیجه، در همان مسیر کاری
          نشانیار.
        </p>
      </div>
      <SmsPanelStats />
      <SendSmsForm onSendNow={sendNow} onSchedule={schedule} />
      <SmsCampaigns />
      <SmsSendingModal
        ref={sendingRef}
        campaigns={campaigns}
        onCancel={(campaignId) => finishSend(campaignId, "canceled")}
      />
    </div>
  );
};

export default SmsPanel;
