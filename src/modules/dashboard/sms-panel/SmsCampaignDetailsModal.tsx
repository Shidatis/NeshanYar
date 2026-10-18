"use client";

import ModalHeader from "@/components/modals/ModalHeader";
import { useState } from "react";
import Button from "st/components/Button";
import { ResponsiveModal } from "st/components/Modal";
import { useModalController, type ModalRefType } from "st/hooks/ModalRef";
import { toJalali } from "st/utils/utils";
import SmsCampaignStatusBadge from "./SmsCampaignStatusBadge";
import { formatAudience, type SmsCampaign } from "./smsCampaign.types";

const formatDateTime = (iso: string | null) => (iso ? toJalali(iso, true) : "—");

/** مدال جزئیات کمپین (payload: کمپین) */
const SmsCampaignDetailsModal = ({ ref }: { ref: ModalRefType }) => {
  const [campaign, setCampaign] = useState<SmsCampaign>();
  const { isOpen, close } = useModalController<SmsCampaign>({
    ref,
    onOpen: setCampaign,
  });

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
              <p className="heading-b6 text-font-default">{campaign.name}</p>
              <div className="gap-8x flex flex-wrap items-center justify-between">
                <span className="body-base text-font-default">
                  {formatAudience(campaign)}
                </span>
                <SmsCampaignStatusBadge status={campaign.status} />
              </div>
              <div className="gap-8x caption-md text-font-neutral flex flex-wrap justify-between">
                <span>تاریخ ایجاد کمپین: {formatDateTime(campaign.createdAt)}</span>
                <span>تاریخ ارسال: {formatDateTime(campaign.sentAt)}</span>
              </div>
            </div>
            <div className="border-border-subtle rounded-12r p-16x gap-12x flex flex-col border">
              <p className="heading-b6 text-font-default">متن پیامک</p>
              <p className="bg-surface-default rounded-8r p-12x body-base text-font-neutral whitespace-pre-line">
                {campaign.message}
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
