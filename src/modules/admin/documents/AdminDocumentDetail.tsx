"use client";

import { IconCopy, IconExport } from "icons";
import Badge from "st/components/Badge";
import Button from "st/components/Button";
import { useToast } from "st/hooks/useToast";
import { toJalali } from "st/utils/utils";
import { useAdminDocumentsMock } from "./AdminDocumentsMockList";
import {
  getAdminDocumentStatusColor,
  type AdminDocumentItem,
} from "./documents.types";

type Props = {
  document: AdminDocumentItem | null;
};

const AdminDocumentDetail = ({ document }: Props) => {
  const { showToast } = useToast();
  const { updateStatus } = useAdminDocumentsMock();

  if (!document) {
    return (
      <aside className="border-border-subtle bg-surface-defaultWhite rounded-12r p-16x flex min-h-[240px] items-center justify-center border">
        <p className="body-base text-font-neutral">یک مدرک را انتخاب کنید</p>
      </aside>
    );
  }

  const copyPhone = async () => {
    try {
      await navigator.clipboard.writeText(document.phone);
      showToast({ content: "شماره تماس کپی شد", type: "success" });
    } catch {
      showToast({ content: "کپی شماره تماس انجام نشد", type: "error" });
    }
  };

  const openFile = () => {
    if (!document.fileUrl) {
      showToast({
        content: "فایل مدرک در داده آزمایشی موجود نیست",
        type: "error",
      });
      return;
    }
    window.open(document.fileUrl, "_blank", "noopener,noreferrer");
  };

  const canReview = document.status === "pending";

  return (
    <aside className="border-border-subtle bg-surface-defaultWhite rounded-12r p-16x gap-16x flex flex-col border">
      <div className="gap-8x flex items-center justify-between">
        <h6 className="heading-b6">جزئیات مدرک</h6>
        <Badge
          color={getAdminDocumentStatusColor(document.status)}
          variant="outlined"
        >
          {document.statusLabel}
        </Badge>
      </div>

      <div className="gap-16x flex flex-col">
        <div className="gap-4x flex flex-col">
          <span className="body-base text-font-neutral">شماره همراه</span>
          <span className="gap-8x flex items-center">
            <span dir="ltr" className="heading-6 tabular-nums">
              {document.phone}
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
          <span className="heading-6">{toJalali(document.submittedAt, true)}</span>
        </div>
        <div className="gap-4x flex flex-col">
          <span className="body-base text-font-neutral">تعداد محاسبه قیمت</span>
          <span className="heading-6">{document.calculationCount} درخواست</span>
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
            <div
              className="bg-surface-neutral rounded-12r h-[160px] w-full max-w-[220px]"
              aria-hidden="true"
            />
            <p className="caption-md text-font-neutral">
              {document.fileName} {document.fileSizeLabel}
            </p>
          </div>
        </div>
      </div>

      {canReview ? (
        <div className="gap-8x grid grid-cols-2">
          <Button
            onPress={() => {
              updateStatus(document.id, "approved");
              showToast({ content: "مدرک تایید شد", type: "success" });
            }}
          >
            تایید مدرک
          </Button>
          <Button
            color="error"
            variant="outlined"
            onPress={() => {
              updateStatus(document.id, "rejected");
              showToast({ content: "مدرک رد شد", type: "success" });
            }}
          >
            رد مدرک
          </Button>
        </div>
      ) : null}
    </aside>
  );
};

export default AdminDocumentDetail;
