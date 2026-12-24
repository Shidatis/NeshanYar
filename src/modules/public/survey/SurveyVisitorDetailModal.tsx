"use client";

import ModalFooter from "@/components/modals/ModalFooter";
import ModalHeader from "@/components/modals/ModalHeader";
import PhoneLink from "@/components/PhoneLink";
import { ResponsiveModal } from "st/components/Modal";
import { ModalRefType, useModalController } from "st/hooks/ModalRef";
import { toJalali } from "st/utils/utils";
import { displayVisitorValue, type SurveyVisitorItem } from "./visitors.types";

const DETAIL_FIELDS: {
  key: keyof SurveyVisitorItem;
  label: string;
}[] = [
  { key: "companyName", label: "نام شرکت" },
  { key: "province", label: "استان" },
  { key: "city", label: "شهرستان" },
  { key: "address", label: "آدرس" },
  { key: "activityField", label: "زمینه فعالیت" },
  { key: "referral", label: "ارجاع" },
  { key: "instagram", label: "اینستاگرام" },
  { key: "whatsapp", label: "شماره واتساپ" },
  { key: "email", label: "ایمیل" },
  { key: "website", label: "سایت" },
  { key: "description", label: "توضیحات" },
];

const SurveyVisitorDetailModal = ({ ref }: { ref: ModalRefType }) => {
  const { isOpen, setIsOpen, payload } = useModalController<SurveyVisitorItem>({
    ref,
  });

  const createdAtLabel = payload?.createdAt
    ? toJalali(payload.createdAt, true)
    : "—";

  const callVisitor = () => {
    if (!payload?.phone) return;
    window.location.assign(`tel:${payload.phone}`);
  };

  return (
    <ResponsiveModal
      isOpen={isOpen}
      onOpenChange={setIsOpen}
      desktopModalClassName="w-full max-w-[600px]"
      modalName="survey-visitor-detail"
    >
      {payload ? (
        <form
          className="gap-24x flex flex-col"
          onSubmit={(event) => {
            event.preventDefault();
            callVisitor();
          }}
        >
          <ModalHeader
            title="جزئیات بازدیدکننده"
            description={`تاریخ ثبت: ${createdAtLabel}`}
            onOpenChange={setIsOpen}
          />

          <div className="gap-8x flex flex-col text-right">
            <p className="heading-b6 text-font-default">{payload.fullName}</p>
            <p className="body-base text-font-default">
              <PhoneLink phone={payload.phone} />
            </p>
          </div>

          <div className="gap-12x bg-surface-default p-16x rounded-8r grid grid-cols-1 sm:grid-cols-3">
            {DETAIL_FIELDS.map((field) => (
              <div
                key={field.key}
                className={
                  field.key === "address" || field.key === "description"
                    ? "gap-4x flex flex-col sm:col-span-3"
                    : "gap-4x flex flex-col"
                }
              >
                <p className="body-xs text-font-neutral">{field.label}</p>
                <p className="body-base text-font-default whitespace-pre-wrap">
                  {displayVisitorValue(
                    payload[field.key] as string | null | undefined,
                  )}
                </p>
              </div>
            ))}
            <div className="gap-4x flex flex-col">
              <p className="body-xs text-font-neutral">ثبت‌کننده</p>
              <p className="body-base text-font-default whitespace-pre-wrap">
                {displayVisitorValue(payload.createdBy?.fullName)}
              </p>
            </div>
            <div className="gap-4x flex flex-col">
              <p className="body-xs text-font-neutral">تلفن ثبت‌کننده</p>
              <p className="body-base text-font-default whitespace-pre-wrap">
                {payload.createdBy?.phone ? (
                  <PhoneLink phone={payload.createdBy.phone} />
                ) : (
                  "—"
                )}
              </p>
            </div>
          </div>

          <ModalFooter
            onOpenChange={setIsOpen}
            submitButtonText="تماس با بازدیدکننده"
            cancelButtonText="بستن"
            isDisabled={!payload.phone}
            actionsEnd
          />
        </form>
      ) : null}
    </ResponsiveModal>
  );
};

export default SurveyVisitorDetailModal;
