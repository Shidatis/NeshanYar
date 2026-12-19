"use client";

import ModalHeader from "@/components/modals/ModalHeader";
import { useState } from "react";
import Button from "st/components/Button";
import { ResponsiveModal } from "st/components/Modal";
import { GetApi } from "st/constants/api";
import { useModalController, type ModalRefType } from "st/hooks/ModalRef";
import { useApiQuery } from "st/hooks/useApi";
import { toJalali } from "st/utils/utils";
import SmsCampaignStatusBadge from "./SmsCampaignStatusBadge";
import {
  toDisplayMessage,
  type SmsCampaign,
  type SmsCampaignDetailResponse,
} from "./smsCampaign.types";
import { useSmsOptions } from "./useSmsPanel";

const formatDateTime = (iso: string | null) => (iso ? toJalali(iso, true) : "—");

/** مدال جزئیات کمپین (payload: ردیف لیست؛ جزئیات هنگام باز شدن دریافت می‌شود) */
const SmsCampaignDetailsModal = ({ ref }: { ref: ModalRefType }) => {
  const [row, setRow] = useState<SmsCampaign>();
  const { isOpen, close } = useModalController<SmsCampaign>({
    ref,
    onOpen: setRow,
  });

  const id = row?.id ?? "";
  const { data } = useApiQuery<SmsCampaignDetailResponse>({
    url: GetApi.smsCampaign.url(id),
    queryKey: GetApi.smsCampaign.key(id),
    queryOptions: { enabled: isOpen && Boolean(id) },
  });
  // The row shows right away; the fetched detail replaces it (recipients aren't shown yet)
  const campaign = data?.data ?? row;

  const { tokens } = useSmsOptions();

  const setIsOpen = (open: boolean) => {
    if (!open) close();
  };

  return (
    <ResponsiveModal
      isOpen={isOpen}
      onOpenChange={setIsOpen}
      desktopModalClassName="w-[560px] max-w-[92vw]"
      modalName="sms-campaign-details"
    >
      <div className="gap-24x flex flex-col">
        <ModalHeader
          title="جزئیات کمپین"
          description="مشاهده پیام ارسال شده و جزئیات کمپین"
          onOpenChange={setIsOpen}
        />
        {campaign && (
          <>
            <div className="bg-surface-default rounded-12r p-16x gap-12x flex flex-col">
              <p className="heading-b6 text-font-default">{campaign.title}</p>
              <div className="gap-8x flex flex-wrap items-center justify-between">
                <span className="body-base text-font-default">
                  {campaign.audienceLabel}
                </span>
                <SmsCampaignStatusBadge
                  status={campaign.status}
                  statusLabel={campaign.statusLabel}
                />
              </div>
              <div className="gap-8x caption-md text-font-neutral flex flex-wrap justify-between">
                <span>تاریخ ایجاد کمپین: {formatDateTime(campaign.createdAt)}</span>
                <span>
                  تاریخ ارسال:{" "}
                  {formatDateTime(campaign.sentAt ?? campaign.scheduledAt)}
                </span>
              </div>
            </div>
            {campaign.status === "rejected" && campaign.rejectionReason ? (
              <div className="border-border-subtle rounded-12r p-16x gap-12x flex flex-col border">
                <p className="heading-b6 text-font-default">علت</p>
                <p className="bg-surface-default rounded-8r p-12x body-base text-font-neutral whitespace-pre-line">
                  {campaign.rejectionReason}
                </p>
              </div>
            ) : null}
            <div className="border-border-subtle rounded-12r p-16x gap-12x flex flex-col border">
              <p className="heading-b6 text-font-default">متن پیامک</p>
              <p className="bg-surface-default rounded-8r p-12x body-base text-font-neutral whitespace-pre-line">
                {toDisplayMessage(campaign.body, tokens)}
              </p>
            </div>
          </>
        )}
        <div className="border-border-subtle pt-12x border-t border-dashed">
          <Button color="ghost" className="w-full" onPress={close}>
            بستن
          </Button>
        </div>
      </div>
    </ResponsiveModal>
  );
};

export default SmsCampaignDetailsModal;
