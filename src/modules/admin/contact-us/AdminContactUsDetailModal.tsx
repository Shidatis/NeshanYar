"use client";

import ModalFooter from "@/components/modals/ModalFooter";
import ModalHeader from "@/components/modals/ModalHeader";
import { useEffect, useState } from "react";
import Button from "st/components/Button";
import Checkbox from "st/components/Form/Checkbox";
import { ResponsiveModal } from "st/components/Modal";
import { GetApi, SendApi } from "st/constants/api";
import { ModalRefType, useModalController } from "st/hooks/ModalRef";
import { useApiMutation } from "st/hooks/useApi";
import { useToast } from "st/hooks/useToast";
import { toJalali } from "st/utils/utils";
import type { AdminContactUsItem } from "./contactUs.types";
import Badge from "st/components/Badge";

const AdminContactUsDetailModal = ({ ref }: { ref: ModalRefType }) => {
  const { isOpen, setIsOpen, payload } = useModalController<AdminContactUsItem>(
    { ref },
  );
  const { showToast } = useToast();
  const [contacted, setContacted] = useState(false);

  const { mutate: updateReadState, isPending } = useApiMutation<
    unknown,
    undefined
  >({
    url: "",
    method: "POST",
    successMessage: "وضعیت درخواست ذخیره شد",
    invalidateQueries: [GetApi.adminContactUs.key],
    onSuccess: () => setIsOpen(false),
  });

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (isOpen && payload) setContacted(payload.isRead);
  }, [isOpen, payload]);

  const createdAtLabel = payload?.createdAt
    ? toJalali(payload.createdAt, true)
    : "—";

  const copyPhone = async () => {
    if (!payload?.phone) return;
    try {
      await navigator.clipboard.writeText(payload.phone);
      showToast({ content: "شماره تماس کپی شد", type: "success" });
    } catch {
      showToast({ content: "کپی شماره تماس انجام نشد", type: "error" });
    }
  };

  const handleSave = () => {
    if (!payload) return;
    if (contacted === payload.isRead) {
      setIsOpen(false);
      return;
    }
    updateReadState(
      undefined,
      contacted
        ? SendApi.adminContactUsRead(payload.id)
        : SendApi.adminContactUsUnread(payload.id),
    );
  };

  return (
    <ResponsiveModal
      isOpen={isOpen}
      onOpenChange={(open) => {
        if (!isPending) setIsOpen(open);
      }}
      desktopModalClassName="w-full max-w-[600px]"
      modalName="admin-contact-us-detail"
    >
      {payload ? (
        <form
          className="gap-24x flex flex-col"
          onSubmit={(event) => {
            event.preventDefault();
            handleSave();
          }}
        >
          <ModalHeader
            title="جزئیات درخواست"
            description={`تاریخ ثبت: ${createdAtLabel}`}
            onOpenChange={setIsOpen}
          />

          <div className="gap-16x flex flex-col sm:flex-row sm:items-center sm:justify-between">
            <div className="gap-8x flex flex-col text-right">
              <p className="heading-b6 text-font-default">{payload.fullName}</p>
              <p dir="ltr" className="body-base text-font-default tabular-nums">
                {payload.phone || "—"}
              </p>
            </div>

            <div className="gap-8x flex w-full flex-col sm:w-auto sm:flex-row sm:items-center">
              <Button
                className="w-full sm:w-auto"
                variant="outlined"
                isDisabled={!payload.phone}
                onPress={copyPhone}
              >
                کپی شماره تماس
              </Button>
              <Button
                className="w-full sm:w-auto"
                isDisabled={!payload.phone}
                onPress={() => {
                  if (payload.phone) {
                    window.location.assign(`tel:${payload.phone}`);
                  }
                }}
              >
                تماس با مشتری
              </Button>
            </div>
          </div>

          <div className="gap-8x bg-surface-default p-16x rounded-8r flex flex-col">
            <Badge color="neutral" variant="outlined">
              {payload.subjectLabel || "—"}
            </Badge>
            <div className="body-base  text-font-default bg-surface-defaultWhite rounded-12r p-16x whitespace-pre-wrap">
              {payload.body || "—"}
            </div>
          </div>

          <div className="gap-12x flex flex-col">
            <p className="heading-b6">مدیریت درخواست</p>
            <Checkbox
              admin
              label="تماس گرفته شد"
              value={contacted}
              onChange={setContacted}
            />
          </div>

          <ModalFooter
            onOpenChange={setIsOpen}
            submitButtonText="ذخیره تغییرات"
            cancelButtonText="لغو و بازگشت"
            isPending={isPending}
            actionsEnd
          />
        </form>
      ) : null}
    </ResponsiveModal>
  );
};

export default AdminContactUsDetailModal;
