"use client";

import ModalHeader from "@/components/modals/ModalHeader";
import Button from "st/components/Button";
import LoadingSpinner from "st/components/LoadingSpinner";
import { ResponsiveModal } from "st/components/Modal";
import { GetApi, SendApi } from "st/constants/api";
import {
  ModalRefType,
  useModalController,
  useModalRef,
} from "st/hooks/ModalRef";
import { useApiMutation, useApiQuery } from "st/hooks/useApi";
import { toJalali } from "st/utils/utils";
import AdminSmsMessageRejectModal from "./AdminSmsMessageRejectModal";
import type {
  AdminSmsMessageDetailResponse,
  AdminSmsMessageItem,
} from "./smsMessages.types";

const AdminSmsMessageDetailModal = ({ ref }: { ref: ModalRefType }) => {
  const rejectRef = useModalRef();
  const { isOpen, setIsOpen, payload } =
    useModalController<AdminSmsMessageItem>({ ref });

  const messageId = payload?.id ?? "";
  const { data, isLoading, isError, refetch } =
    useApiQuery<AdminSmsMessageDetailResponse>({
      url: GetApi.adminSmsMessageDetail.url(messageId),
      queryKey: GetApi.adminSmsMessageDetail.key(messageId),
      queryOptions: { enabled: isOpen && Boolean(messageId) },
    });

  const detail = data?.data;
  const message = detail ?? payload;
  const canReview = Boolean(detail?.canReview);

  const { mutate: approveMessage, isPending: isApproving } = useApiMutation<
    unknown,
    undefined
  >({
    url: "",
    method: "POST",
    successMessage: "پیام تایید شد",
    invalidateQueries: [
      GetApi.adminSmsMessages.key,
      ...(messageId ? [GetApi.adminSmsMessageDetail.key(messageId)] : []),
    ],
    onSuccess: () => setIsOpen(false),
  });

  const createdAtLabel = message?.createdAt
    ? toJalali(message.createdAt, true)
    : "—";

  const handleOpenChange = (open: boolean) => {
    if (!open && !isApproving) setIsOpen(false);
  };

  return (
    <>
      <ResponsiveModal
        isOpen={isOpen}
        onOpenChange={handleOpenChange}
        desktopModalClassName="w-full max-w-[600px]"
        modalName="admin-sms-message-detail"
      >
        <div className="gap-24x flex flex-col">
          <ModalHeader
            title="جزئیات پیام"
            description={`تاریخ ثبت: ${createdAtLabel}`}
            onOpenChange={handleOpenChange}
          />

          {isOpen && isLoading && !message ? (
            <LoadingSpinner />
          ) : isOpen && isError && !detail ? (
            <div className="gap-8x flex flex-col">
              <p role="alert">دریافت جزئیات پیام امکان‌پذیر نبود.</p>
              <Button onPress={() => refetch()}>تلاش دوباره</Button>
            </div>
          ) : message ? (
            <>
              <div className="gap-16x flex flex-col sm:flex-row sm:items-center sm:justify-between">
                <div className="gap-8x flex flex-col text-right">
                  <p className="heading-b6 text-font-default">
                    {message.userName || "—"}
                  </p>
                  <p className="body-base text-font-default">
                    میزکار: {message.workspaceName || "—"}
                  </p>
                </div>

                {canReview ? (
                  <div className="gap-8x flex w-full flex-col sm:w-auto sm:flex-row sm:items-center">
                    <Button
                      className="w-full sm:w-auto"
                      color="error"
                      variant="outlined"
                      isDisabled={isApproving}
                      onPress={() => rejectRef.current.open({ id: message.id })}
                    >
                      رد درخواست
                    </Button>
                    <Button
                      className="w-full sm:w-auto"
                      isPending={isApproving}
                      onPress={() =>
                        approveMessage(
                          undefined,
                          SendApi.adminSmsMessageApprove(message.id),
                        )
                      }
                    >
                      تایید پیام
                    </Button>
                  </div>
                ) : null}
              </div>

              <div className="bg-surface-default rounded-12r p-16x">
                <p className="body-base text-font-default whitespace-pre-wrap">
                  {message.body || "—"}
                </p>
              </div>
            </>
          ) : null}

          <div className="border-border-subtle pt-12x border-t border-dashed">
            <Button
              color="ghost"
              className="w-full"
              isDisabled={isApproving}
              onPress={() => handleOpenChange(false)}
            >
              بستن
            </Button>
          </div>
        </div>
      </ResponsiveModal>
      <AdminSmsMessageRejectModal
        ref={rejectRef}
        onRejected={() => setIsOpen(false)}
      />
    </>
  );
};

export default AdminSmsMessageDetailModal;
