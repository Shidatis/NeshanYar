"use client";

import DesignFollowUpsModal, {
  type DesignFollowUp,
} from "@/modules/dashboard/customers/details/components/DesignFollowUpsModal";
import DesignPreviewModal from "@/modules/dashboard/customers/details/components/DesignPreviewModal";
import UploadDesignModal from "@/modules/dashboard/customers/details/components/UploadDesignModal";
import { useSalesOpportunityDesignsByCustomer } from "@/modules/dashboard/opportunity/useSalesOpportunities";
import type { SalesOpDesign } from "@/modules/dashboard/opportunity/opportunity.types";
import { IconImport } from "icons";
import Image from "next/image";
import { useMemo, useState } from "react";
import Button from "st/components/Button";
import { toJalali } from "st/utils/utils";

export type DesignVersion = {
  id: string;
  title: string;
  designedAt: string;
  fileName: string;
  imageSrc: string;
};

const isRemoteOrBlobSrc = (src: string) =>
  /^https?:\/\//i.test(src) || src.startsWith("blob:");

const mapSalesOpDesignToDesignVersion = (
  design: SalesOpDesign,
): DesignVersion => {
  const svgUrl = design.svgUrl?.trim() || "";
  const fileName = svgUrl
    ? svgUrl.split("/").pop()?.split("?")[0] || "design.svg"
    : "design.svg";
  return {
    id: design.id,
    title: design.title || "طرح",
    designedAt: design.designDate || design.createdAt || "",
    fileName,
    imageSrc: svgUrl,
  };
};

const DesignVersionCard = ({
  item,
  onOpenPreview,
  onOpenFollowUps,
}: {
  item: DesignVersion;
  onOpenPreview: (item: DesignVersion) => void;
  onOpenFollowUps: (item: DesignVersion) => void;
}) => (
  <article className="border-border-subtle bg-surface-defaultWhite gap-8x p-16x rounded-12r flex min-w-0 flex-col border">
    <div className="rounded-8r relative aspect-240/200 h-[200px] w-full overflow-hidden">
      {!item.imageSrc ? (
        <div className="bg-surface-neutral absolute inset-0" aria-hidden />
      ) : isRemoteOrBlobSrc(item.imageSrc) ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={item.imageSrc}
          alt={item.title}
          className="absolute inset-0 h-full w-full object-cover"
        />
      ) : (
        <Image
          src={item.imageSrc}
          alt={item.title}
          fill
          className="object-cover"
          sizes="(max-width: 768px) 100vw, 360px"
        />
      )}
      <div className="absolute inset-0 bg-black/20" aria-hidden />
    </div>

    <div className="border-border-subtle pb-12x pt-8x border-b border-dashed">
      <h6 className="heading-6 text-font-default text-start">{item.title}</h6>
    </div>

    <div className="body-base flex w-full min-w-0 flex-col">
      <div className="gap-8x py-8x flex w-full items-start justify-between">
        <p className="heading-6 text-font-neutral min-w-0 flex-1 text-start">
          تاریخ ثبت
        </p>
        <p className="text-font-default shrink-0 whitespace-nowrap">
          {item.designedAt ? toJalali(item.designedAt) : "—"}
        </p>
      </div>
      <div className="gap-8x py-8x flex w-full min-w-0 items-start justify-between">
        <p className="heading-6 text-font-neutral shrink-0 text-start">
          نام فایل
        </p>
        <p
          className="text-font-default min-w-0 flex-1 truncate text-end"
          title={item.fileName}
        >
          {item.fileName}
        </p>
      </div>
    </div>

    <div className="gap-8x flex w-full items-start">
      <Button
        color="ghost"
        className="flex-1"
        isDisabled={!item.imageSrc}
        onPress={() => onOpenPreview(item)}
      >
        مشاهده طرح
      </Button>
      <Button
        variant="outlined"
        color="primary"
        className="flex-1"
        onPress={() => onOpenFollowUps(item)}
      >
        پیگیری‌ها
      </Button>
    </div>
  </article>
);

type DesignVersionsProps = {
  designs?: DesignVersion[];
  opportunityId?: string;
  customerId?: string;
};

const DesignVersions = ({
  designs: designsProp,
  opportunityId,
  customerId,
}: DesignVersionsProps = {}) => {
  const {
    designs: designsByCustomer = [],
    isLoading: isLoadingCustomerDesigns,
  } = useSalesOpportunityDesignsByCustomer(customerId);

  const mappedCustomerDesigns = useMemo(
    () => designsByCustomer.map(mapSalesOpDesignToDesignVersion),
    [designsByCustomer],
  );

  const designs = customerId ? mappedCustomerDesigns : (designsProp ?? []);

  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [followUpsByDesign, setFollowUpsByDesign] = useState<
    Record<string, DesignFollowUp[]>
  >({});
  const [activeDesign, setActiveDesign] = useState<DesignVersion | null>(null);
  const [previewDesign, setPreviewDesign] = useState<DesignVersion | null>(
    null,
  );
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  const openPreview = (item: DesignVersion) => {
    setPreviewDesign(item);
    setIsPreviewOpen(true);
  };

  // برای حالت مشتری: نمایش loading state
  if (customerId && isLoadingCustomerDesigns) {
    return (
      <div className="border-border-subtle rounded-12r gap-8x p-32x flex flex-col items-center justify-center border text-center">
        <h6 className="heading-b6 text-font-default">در حال بارگذاری...</h6>
        <p className="body-base text-font-neutral">
          در حال دریافت طراحی‌های فرصت‌های فروش
        </p>
      </div>
    );
  }

  return (
    <div className="gap-16x flex min-w-0 flex-col">
      {!customerId && (
        <div className="flex w-full items-center justify-end">
          <Button
            color="secondary"
            iconLeft={<IconImport />}
            onPress={() => setIsUploadOpen(true)}
          >
            بارگذاری فایل svg
          </Button>
        </div>
      )}

      {designs.length === 0 ? (
        <div className="border-border-subtle rounded-12r gap-8x p-32x flex flex-col items-center justify-center border text-center">
          <h6 className="heading-b6 text-font-default">طرحی ثبت نشده</h6>
          <p className="body-base text-font-neutral">
            {customerId
              ? "برای این مشتری هیچ طراحی‌ای ثبت نشده است"
              : "با بارگذاری فایل SVG، نسخه‌های ثبت‌شده طرح اینجا دیده می‌شوند."}
          </p>
        </div>
      ) : (
        <div className="gap-16x grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid">
          {designs.map((item) => (
            <DesignVersionCard
              key={item.id}
              item={item}
              onOpenPreview={openPreview}
              onOpenFollowUps={setActiveDesign}
            />
          ))}
        </div>
      )}

      {!customerId && (
        <UploadDesignModal
          isOpen={isUploadOpen}
          onOpenChange={setIsUploadOpen}
          opportunityId={opportunityId}
        />
      )}

      <DesignPreviewModal
        isOpen={isPreviewOpen}
        onOpenChange={setIsPreviewOpen}
        title={previewDesign?.title ?? ""}
        imageSrc={previewDesign?.imageSrc ?? ""}
        fileName={previewDesign?.fileName ?? "design.svg"}
      />

      <DesignFollowUpsModal
        isOpen={activeDesign != null}
        onOpenChange={(open) => {
          if (!open) setActiveDesign(null);
        }}
        designTitle={activeDesign?.title ?? ""}
        followUps={
          activeDesign ? (followUpsByDesign[activeDesign.id] ?? []) : []
        }
        onChangeFollowUps={(next) => {
          if (!activeDesign) return;
          setFollowUpsByDesign((prev) => ({
            ...prev,
            [activeDesign.id]: next,
          }));
        }}
      />
    </div>
  );
};

export default DesignVersions;
