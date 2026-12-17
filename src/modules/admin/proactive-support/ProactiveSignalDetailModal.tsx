"use client";

import ModalHeader from "@/components/modals/ModalHeader";
import Badge from "st/components/Badge";
import Button from "st/components/Button";
import LoadingSpinner from "st/components/LoadingSpinner";
import { ResponsiveModal } from "st/components/Modal";
import { GetApi } from "st/constants/api";
import { ModalRefType, useModalController } from "st/hooks/ModalRef";
import { useApiQuery } from "st/hooks/useApi";
import {
  getProactiveUrgencyMeta,
  type ProactiveSignalDetailResponse,
} from "./proactiveSupport.types";

const ProactiveSignalDetailModal = ({ ref }: { ref: ModalRefType }) => {
  const { isOpen, setIsOpen, payload: signalId } = useModalController<string>({
    ref,
  });

  const { data, isLoading, isError, refetch } =
    useApiQuery<ProactiveSignalDetailResponse>({
      url: GetApi.adminProactiveSupportSignalDetail.url(signalId ?? ""),
      queryKey: GetApi.adminProactiveSupportSignalDetail.key(signalId ?? ""),
      queryOptions: { enabled: isOpen && !!signalId },
      hasToast: false,
    });

  const detail = data?.data;
  const urgency = detail ? getProactiveUrgencyMeta(detail.urgent) : null;

  const handleOpenChange = (open: boolean) => {
    setIsOpen(open);
  };

  const callCustomer = () => {
    if (!detail?.userPhone) return;
    window.location.assign(`tel:${detail.userPhone}`);
  };

  return (
    <ResponsiveModal
      isOpen={isOpen}
      onOpenChange={handleOpenChange}
      modalName="proactive-support-signal-detail"
      desktopModalClassName="w-full max-w-[600px]"
    >
      <div className="gap-24x flex flex-col">
        <ModalHeader
          title="بررسی سیگنال"
          description={
            detail
              ? `کاربر: ${detail.userName || "—"} - میزکار: ${detail.workspaceName || "—"}`
              : undefined
          }
          onOpenChange={handleOpenChange}
        />

        {!isOpen ? null : isLoading ? (
          <LoadingSpinner />
        ) : isError || !detail ? (
          <div className="gap-8x flex flex-col">
            <p role="alert" className="body-base text-font-error">
              دریافت جزئیات سیگنال با خطا مواجه شد.
            </p>
            <Button onPress={() => refetch()}>تلاش دوباره</Button>
          </div>
        ) : (
          <>
            <div className="bg-surface-default p-16x gap-8x flex flex-col rounded-12r">
              {urgency ? (
                <Badge color={urgency.color} variant="outlined">
                  {urgency.label}
                </Badge>
              ) : null}
              <span className="heading-b6 text-font-default">
                {detail.title}
              </span>
              {detail.summary ? (
                <span className="body-base text-font-neutral">
                  {detail.summary}
                </span>
              ) : null}
            </div>

            {detail.followUps.length > 0 ? (
              <div className="gap-12x flex flex-col">
                <h3 className="heading-6 text-font-default">پیگیری‌ها</h3>
                <div className="gap-12x flex flex-col">
                  {detail.followUps.map((followUp) => (
                    <div
                      key={followUp.id}
                      className="border-border-subtle p-12x gap-4x flex flex-col rounded-12r border"
                    >
                      <span className="body-base text-font-default font-medium">
                        {followUp.adminName || "—"}
                      </span>
                      <span className="body-base text-font-neutral">
                        {followUp.note}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
          </>
        )}

        <div className="pt-12x border-border-subtle gap-12x flex flex-col-reverse border-t border-dashed sm:flex-row sm:justify-end">
          <Button
            color="ghost"
            variant="outlined"
            className="w-full sm:w-fit"
            onPress={() => handleOpenChange(false)}
          >
            بستن
          </Button>
          <Button
            color="success"
            variant="outlined"
            className="w-full sm:w-fit"
          >
            برطرف شد
          </Button>
          <Button
            className="w-full sm:w-fit"
            isDisabled={!detail?.userPhone}
            onPress={callCustomer}
          >
            تماس با مشتری
          </Button>
        </div>
      </div>
    </ResponsiveModal>
  );
};

export default ProactiveSignalDetailModal;
