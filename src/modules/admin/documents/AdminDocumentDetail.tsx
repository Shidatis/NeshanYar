"use client";

import { IconCopy, IconExport } from "icons";
import Image from "next/image";
import Badge from "st/components/Badge";
import Button from "st/components/Button";
import LoadingSpinner from "st/components/LoadingSpinner";
import { GetApi, SendApi } from "st/constants/api";
import { useApiMutation, useApiQuery } from "st/hooks/useApi";
import { useToast } from "st/hooks/useToast";
import { formatNumber } from "st/utils/parser";
import { toJalali } from "st/utils/utils";
import {
  getAdminDocumentStatusColor,
  getAdminDocumentStatusLabel,
  type AdminUserDocumentDetailResponse,
} from "./documents.types";

type Props = {
  userId: string | null;
};

const AdminDocumentDetail = ({ userId }: Props) => {
  const { showToast } = useToast();
  const { data, isLoading, isError, refetch } =
    useApiQuery<AdminUserDocumentDetailResponse>({
      url: userId ? GetApi.adminUserDocumentDetail.url(userId) : "",
      queryKey: userId
        ? GetApi.adminUserDocumentDetail.key(userId)
        : ["admin-user-document-detail", "none"],
      queryOptions: { enabled: Boolean(userId) },
    });
  const detail = data?.data;

  const invalidateQueries = [
    GetApi.adminUserDocuments.key,
    ...(userId ? [GetApi.adminUserDocumentDetail.key(userId)] : []),
  ];

  const { mutate: approveDocument, isPending: isApproving } = useApiMutation<
    AdminUserDocumentDetailResponse,
    undefined
  >({
    url: userId ? SendApi.adminUserDocumentApprove(userId) : "",
    method: "POST",
    successMessage: "مدرک تایید شد",
    invalidateQueries,
  });

  const { mutate: rejectDocument, isPending: isRejecting } = useApiMutation<
    AdminUserDocumentDetailResponse,
    undefined
  >({
    url: userId ? SendApi.adminUserDocumentReject(userId) : "",
    method: "POST",
    successMessage: "مدرک رد شد",
    invalidateQueries,
  });

  const isPending = isApproving || isRejecting;

  if (!userId) {
    return (
      <aside className="border-border-subtle bg-surface-defaultWhite rounded-12r p-16x flex min-h-[240px] items-center justify-center border">
        <p className="body-base text-font-neutral">یک مدرک را انتخاب کنید</p>
      </aside>
    );
  }

  if (isLoading && !detail) {
    return (
      <aside className="border-border-subtle bg-surface-defaultWhite rounded-12r p-16x flex min-h-[240px] items-center justify-center border">
        <LoadingSpinner fullPage={false} />
      </aside>
    );
  }

  if (isError && !detail) {
    return (
      <aside className="border-border-subtle bg-surface-defaultWhite rounded-12r p-16x gap-8x flex min-h-[240px] flex-col items-center justify-center border">
        <p className="body-base text-font-neutral" role="alert">
          دریافت جزئیات مدرک امکان‌پذیر نبود.
        </p>
        <Button onPress={() => refetch()}>تلاش دوباره</Button>
      </aside>
    );
  }

  if (!detail) return null;

  const copyPhone = async () => {
    try {
      await navigator.clipboard.writeText(detail.phone);
      showToast({ content: "شماره تماس کپی شد", type: "success" });
    } catch {
      showToast({ content: "کپی شماره تماس انجام نشد", type: "error" });
    }
  };

  const openFile = () => {
    if (!detail.document.url) return;
    window.open(detail.document.url, "_blank", "noopener,noreferrer");
  };

  const canReview = detail.status === "pending";

  return (
    <aside className="border-border-subtle bg-surface-defaultWhite rounded-12r p-16x gap-16x flex flex-col border">
      <div className="gap-8x flex items-center justify-between">
        <h6 className="heading-b6">جزئیات مدرک</h6>
        <Badge
          color={getAdminDocumentStatusColor(detail.status)}
          variant="outlined"
        >
          {getAdminDocumentStatusLabel(detail.status)}
        </Badge>
      </div>

      <div className="gap-16x flex flex-col">
        <div className="gap-4x flex flex-col">
          <span className="body-base text-font-neutral">شماره همراه</span>
          <span className="gap-8x flex items-center">
            <span dir="ltr" className="heading-6 tabular-nums">
              {detail.phone}
            </span>
            <Button
              iconOnly
              color="ghost"
              aria-label="کپی شماره همراه"
              icon={<IconCopy width={20} height={20} />}
              onPress={copyPhone}
            />
          </span>
        </div>
        <div className="gap-4x flex flex-col">
          <span className="body-base text-font-neutral">تاریخ ارسال</span>
          <span className="heading-6">{toJalali(detail.submittedAt, true)}</span>
        </div>
        <div className="gap-4x flex flex-col">
          <span className="body-base text-font-neutral">تعداد محاسبه قیمت</span>
          <span className="heading-6">
            {formatNumber(detail.priceCalculationCount, "en")} درخواست
          </span>
        </div>
      </div>

      <div className="gap-8x flex flex-col">
        <p className="heading-b6">فایل مدرک ارسالی</p>
        <div className="border-border-subtle rounded-12r overflow-hidden border">
          <div className="border-border-subtle px-16x py-12x flex items-center justify-between border-b">
            <span className="body-base">تصویر</span>
            <Button
              iconOnly
              color="ghost"
              aria-label="باز کردن فایل مدرک"
              icon={<IconExport width={20} height={20} />}
              onPress={openFile}
            />
          </div>
          <div className="p-16x gap-12x flex flex-col items-center">
            {detail.document.url ? (
              <div className="relative h-[160px] w-full max-w-[220px]">
                <Image
                  src={detail.document.url}
                  alt={detail.document.fileName}
                  fill
                  sizes="220px"
                  className="rounded-12r object-contain"
                  unoptimized
                />
              </div>
            ) : null}
            <p className="caption-md text-font-neutral">{detail.document.fileName}</p>
          </div>
        </div>
      </div>

      {canReview ? (
        <div className="gap-8x grid grid-cols-2">
          <Button
            isPending={isApproving}
            isDisabled={isRejecting}
            onPress={() => approveDocument(undefined)}
          >
            تایید مدرک
          </Button>
          <Button
            color="error"
            variant="outlined"
            isPending={isRejecting}
            isDisabled={isApproving}
            onPress={() => rejectDocument(undefined)}
          >
            رد مدرک
          </Button>
        </div>
      ) : null}
    </aside>
  );
};

export default AdminDocumentDetail;
