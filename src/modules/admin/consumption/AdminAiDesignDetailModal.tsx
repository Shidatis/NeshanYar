"use client";

import ModalHeader from "@/components/modals/ModalHeader";
import Button from "st/components/Button";
import LoadingSpinner from "st/components/LoadingSpinner";
import { ResponsiveModal } from "st/components/Modal";
import { GetApi } from "st/constants/api";
import { ModalRefType, useModalController } from "st/hooks/ModalRef";
import { useApiQuery } from "st/hooks/useApi";
import { toJalali } from "st/utils/utils";
import {
  EMPTY_VALUE,
  formatAsciiNumber,
  type AdminAiDesignDetailResponse,
} from "./consumption.types";

const svgSrc = (svg: string) =>
  `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;

const textOrDash = (value?: string | null) => {
  const text = value?.trim();
  return text ? text : EMPTY_VALUE;
};

const numberOrDash = (value?: number | null) =>
  typeof value === "number" && Number.isFinite(value)
    ? formatAsciiNumber(value)
    : EMPTY_VALUE;

const DetailRow = ({
  label,
  value,
  ltr = false,
}: {
  label: string;
  value: string;
  ltr?: boolean;
}) => (
  <div className="gap-8x flex items-start justify-between">
    <span className="body-base text-font-neutral shrink-0">{label}</span>
    <span
      dir={ltr ? "ltr" : undefined}
      className="body-base text-font-default min-w-0 text-end break-words"
    >
      {value}
    </span>
  </div>
);

const ColorValue = ({ value }: { value?: string | null }) => {
  const color = value?.trim();
  if (!color) {
    return <span className="body-base text-font-default">{EMPTY_VALUE}</span>;
  }

  return (
    <span className="gap-8x flex items-center justify-end">
      <span
        aria-hidden
        className="border-border-subtle rounded-4r size-16x shrink-0 border"
        style={{ backgroundColor: color }}
      />
      <span dir="ltr" className="body-base text-font-default">
        {color}
      </span>
    </span>
  );
};

const AdminAiDesignDetailModal = ({ ref }: { ref: ModalRefType }) => {
  const { isOpen, setIsOpen, payload: designId } = useModalController<string>({
    ref,
  });

  const { data, isLoading, isError, refetch } =
    useApiQuery<AdminAiDesignDetailResponse>({
      url: GetApi.adminAiDesignDetail.url(designId ?? ""),
      queryKey: GetApi.adminAiDesignDetail.key(designId ?? ""),
      queryOptions: { enabled: isOpen && Boolean(designId) },
    });

  const detail = data?.data;
  const createdAtLabel = detail?.createdAt
    ? toJalali(detail.createdAt, true)
    : EMPTY_VALUE;

  const handleOpenChange = (open: boolean) => {
    setIsOpen(open);
  };

  return (
    <ResponsiveModal
      isOpen={isOpen}
      onOpenChange={handleOpenChange}
      desktopModalClassName="w-full max-w-[600px]"
      modalName="admin-ai-design-detail"
    >
      <div className="gap-24x flex flex-col">
        <ModalHeader
          title="جزئیات درخواست طراحی"
          description={`تاریخ ثبت: ${createdAtLabel}`}
          onOpenChange={handleOpenChange}
        />

        {!isOpen ? null : isLoading ? (
          <LoadingSpinner />
        ) : isError || !detail ? (
          <div className="gap-8x flex flex-col">
            <p role="alert" className="body-base text-font-error">
              دریافت جزئیات طرح با خطا مواجه شد.
            </p>
            <Button onPress={() => refetch()}>تلاش دوباره</Button>
          </div>
        ) : (
          <>
            <div className="bg-surface-subtle rounded-12r p-16x flex min-h-[180px] items-center justify-center overflow-hidden">
              {detail.svg?.trim() ? (
                <img
                  alt={`پیش‌نمایش طرح ${textOrDash(detail.businessName)}`}
                  src={svgSrc(detail.svg)}
                  className="max-h-[220px] w-full object-contain"
                />
              ) : (
                <span className="body-base text-font-neutral">{EMPTY_VALUE}</span>
              )}
            </div>

            <div className="gap-12x flex flex-col">
              <h6 className="heading-b6">طرح</h6>
              <DetailRow label="شناسه" value={textOrDash(detail.id)} ltr />
              <DetailRow
                label="نام کسب‌وکار"
                value={textOrDash(detail.businessName)}
              />
              <DetailRow
                label="توضیح کوتاه در مورد کسب‌وکار"
                value={textOrDash(detail.businessDescription)}
              />
              <DetailRow
                label="عرض (میلی‌متر)"
                value={numberOrDash(detail.widthMm)}
              />
              <DetailRow
                label="ارتفاع (میلی‌متر)"
                value={numberOrDash(detail.heightMm)}
              />
              <div className="gap-8x flex items-center justify-between">
                <span className="body-base text-font-neutral">رنگ پس‌زمینه</span>
                <ColorValue value={detail.primaryColor} />
              </div>
              <div className="gap-8x flex items-center justify-between">
                <span className="body-base text-font-neutral">رنگ متن</span>
                <ColorValue value={detail.textColor} />
              </div>
              <DetailRow
                label="طراحی لوگو"
                value={detail.generateLogo ? "بله" : "خیر"}
              />
              <DetailRow
                label="توضیح لوگوی دلخواه"
                value={textOrDash(detail.logoDescription)}
              />
            </div>

            <div className="gap-12x flex flex-col">
              <h6 className="heading-b6">کاربر و میزکار</h6>
              <DetailRow
                label="کاربر"
                value={textOrDash(detail.createdBy?.fullName)}
              />
              <DetailRow
                label="شناسه کاربر"
                value={textOrDash(detail.createdBy?.id)}
                ltr
              />
              <DetailRow
                label="میزکار"
                value={textOrDash(detail.workspace?.name)}
              />
              <DetailRow
                label="شناسه میزکار"
                value={textOrDash(detail.workspace?.id)}
                ltr
              />
            </div>

            <div className="gap-12x flex flex-col">
              <h6 className="heading-b6">مصرف</h6>
              <DetailRow
                label="مدل"
                value={textOrDash(detail.usage?.model)}
                ltr
              />
              <DetailRow
                label="میزان تلاش"
                value={textOrDash(detail.usage?.effort)}
                ltr
              />
              <DetailRow
                label="وضعیت"
                value={textOrDash(detail.usage?.status)}
                ltr
              />
              <DetailRow
                label="توکن ورودی"
                value={numberOrDash(detail.usage?.inputTokens)}
              />
              <DetailRow
                label="توکن کش‌شده"
                value={numberOrDash(detail.usage?.cachedTokens)}
              />
              <DetailRow
                label="توکن نوشتن کش"
                value={numberOrDash(detail.usage?.cacheWriteTokens)}
              />
              <DetailRow
                label="توکن نوشتن کش 12 ساعته"
                value={numberOrDash(detail.usage?.cacheWrite12hTokens)}
              />
              <DetailRow
                label="توکن خروجی"
                value={numberOrDash(detail.usage?.outputTokens)}
              />
              <DetailRow
                label="توکن استدلال"
                value={numberOrDash(detail.usage?.reasoningTokens)}
              />
              <DetailRow
                label="مجموع توکن"
                value={numberOrDash(detail.usage?.totalTokens)}
              />
              <DetailRow
                label="هزینه تخمینی (دلار)"
                value={
                  typeof detail.usage?.estimatedCostUsd === "number" &&
                  Number.isFinite(detail.usage.estimatedCostUsd)
                    ? detail.usage.estimatedCostUsd.toLocaleString("en-US", {
                        maximumFractionDigits: 8,
                      })
                    : EMPTY_VALUE
                }
                ltr
              />
            </div>
          </>
        )}

        <div className="border-border-subtle pt-12x border-t border-dashed">
          <Button
            color="ghost"
            className="w-full"
            onPress={() => handleOpenChange(false)}
          >
            بستن
          </Button>
        </div>
      </div>
    </ResponsiveModal>
  );
};

export default AdminAiDesignDetailModal;
