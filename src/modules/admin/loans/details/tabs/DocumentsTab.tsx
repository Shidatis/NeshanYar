"use client";

import type {
  LoanManagementDetailData,
  LoanManagementDetailDocument,
} from "@/modules/admin/loans/details/loanManagementDetail.types";
import { useRouter } from "next/navigation";
import Button from "st/components/Button";

type DocumentsTabProps = {
  loanData?: LoanManagementDetailData;
};

const documentTitle = (document: LoanManagementDetailDocument) =>
  document.documentType?.trim() ||
  document.originalName?.trim() ||
  "مدرک بدون عنوان";

const DocumentsTab = ({ loanData }: DocumentsTabProps) => {
  const router = useRouter();
  const documents = loanData?.documents ?? [];

  const openDocument = (url: string) => {
    if (!url) return;
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const openCorrectionChat = (document: LoanManagementDetailDocument) => {
    if (!loanData?.id) return;

    const title = documentTitle(document);
    const params = new URLSearchParams();
    params.set(
      "draft",
      `لطفاً تصویر «${title}» را اصلاح کنید و مجدداً ارسال نمایید.`,
    );
    if (document.url) {
      params.set("attUrl", document.url);
      params.set("attKey", document.key || document.id || document.url);
      params.set("attName", document.originalName?.trim() || title);
      params.set("attMime", document.mimeType || "image/jpeg");
      params.set("attSize", String(document.size ?? 0));
    }

    if (loanData.chatUrl) {
      const chatUrl = loanData.chatUrl.trim();
      params.set("token", chatUrl.replace(/\/+$/, "").slice(-5));
      try {
        const url = new URL(chatUrl, window.location.origin);
        const fromPath = url.pathname.match(
          /\/(?:admin\/)?conversations\/([^/]+)/,
        )?.[1];
        const conversationId = url.searchParams.get("c") || fromPath;
        if (conversationId && conversationId !== loanData.id) {
          params.set("c", conversationId);
        }
      } catch {
        // token-only query is enough
      }
    }

    router.push(`/admin/conversations/${loanData.id}?${params.toString()}`);
  };

  return (
    <div className="gap-32x flex flex-col">
      <div className="gap-8x flex flex-col">
        <h6 className="heading-b6">مدارک مشتری</h6>
        <p className="body-base">
          از این بخش مدارک بارگذاری‌شده توسط مشتری را مشاهده و بررسی کنید.
        </p>
      </div>

      {documents.length === 0 ? (
        <p className="body-base text-font-neutral">مدرکی ثبت نشده است.</p>
      ) : (
        <div className="gap-16x flex flex-col">
          {documents.map((document) => (
            <DocumentCard
              key={document.id || document.key || document.url}
              title={documentTitle(document)}
              onView={() => openDocument(document.url)}
              onRequestCorrection={() => openCorrectionChat(document)}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default DocumentsTab;

function DocumentCard({
  title,
  onView,
  onRequestCorrection,
}: {
  title: string;
  onView: () => void;
  onRequestCorrection: () => void;
}) {
  return (
    <div className="border-border-subtle rounded-12r p-16x gap-32x flex flex-col border md:flex-row md:items-center md:justify-between">
      <h6 className="heading-b6">{title}</h6>
      <div className="gap-16x grid grid-cols-2">
        <Button color="ghost" variant="outlined" size="lg" onPress={onView}>
          مشاهده
        </Button>
        <Button
          color="ghost"
          variant="outlined"
          size="lg"
          onPress={onRequestCorrection}
        >
          ارسال پیام برای اصلاح
        </Button>
      </div>
    </div>
  );
}
