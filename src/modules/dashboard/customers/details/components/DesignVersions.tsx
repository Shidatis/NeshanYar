"use client";

import DesignFollowUpsModal, {
  type DesignFollowUp,
} from "@/modules/dashboard/customers/details/components/DesignFollowUpsModal";
import UploadDesignModal from "@/modules/dashboard/customers/details/components/UploadDesignModal";
import { IconImport } from "icons";
import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import Button from "st/components/Button";
import { TablePagination } from "st/components/Table";
import { toJalali } from "st/utils/utils";

export type DesignVersion = {
  id: string;
  title: string;
  designedAt: string;
  fileName: string;
  imageSrc: string;
};

const PAGE_SIZE = 6;

const isRemoteOrBlobSrc = (src: string) =>
  /^https?:\/\//i.test(src) || src.startsWith("blob:");

const DesignVersionCard = ({
  item,
  onOpenFollowUps,
}: {
  item: DesignVersion;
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
        <p className="text-font-default min-w-0 flex-1 truncate text-end" title={item.fileName}>
          {item.fileName}
        </p>
      </div>
    </div>

    <div className="gap-8x flex w-full items-start">
      <Button color="ghost" className="flex-1">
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
};

const DesignVersions = ({
  designs: designsProp,
  opportunityId,
}: DesignVersionsProps = {}) => {
  const [designs, setDesigns] = useState<DesignVersion[]>(
    () => designsProp ?? [],
  );
  const [pageNumber, setPageNumber] = useState(1);
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [followUpsByDesign, setFollowUpsByDesign] = useState<
    Record<string, DesignFollowUp[]>
  >({});
  const [activeDesign, setActiveDesign] = useState<DesignVersion | null>(null);

  useEffect(() => {
    if (designsProp !== undefined) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setDesigns(designsProp);
      setPageNumber(1);
    }
  }, [designsProp]);

  const pageItems = useMemo(() => {
    const start = (pageNumber - 1) * PAGE_SIZE;
    return designs.slice(start, start + PAGE_SIZE);
  }, [designs, pageNumber]);

  return (
    <div className="gap-16x flex min-w-0 flex-col">
      <div className="flex w-full items-center justify-end">
        <Button
          color="secondary"
          iconLeft={<IconImport />}
          onPress={() => setIsUploadOpen(true)}
        >
          بارگذاری فایل svg
        </Button>
      </div>

      {pageItems.length === 0 ? (
        <div className="border-border-subtle rounded-12r gap-8x p-32x flex flex-col items-center justify-center border text-center">
          <h6 className="heading-b6 text-font-default">طرحی ثبت نشده</h6>
          <p className="body-base text-font-neutral">
            با بارگذاری فایل SVG، نسخه‌های ثبت‌شده طرح اینجا دیده می‌شوند.
          </p>
        </div>
      ) : (
        <div className="gap-16x grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid">
          {pageItems.map((item) => (
            <DesignVersionCard
              key={item.id}
              item={item}
              onOpenFollowUps={setActiveDesign}
            />
          ))}
        </div>
      )}

      <TablePagination
        title="طرح‌ها"
        totalItems={designs.length}
        itemsPerPage={PAGE_SIZE}
        currentPage={pageNumber}
        onPageChange={setPageNumber}
      />

      <UploadDesignModal
        isOpen={isUploadOpen}
        onOpenChange={setIsUploadOpen}
        opportunityId={opportunityId}
        onLocalAdd={
          opportunityId
            ? undefined
            : (payload) => {
                const next: DesignVersion = {
                  id: `design-${Date.now()}`,
                  title: payload.title,
                  designedAt: payload.designDate,
                  fileName: payload.fileName,
                  imageSrc: payload.svgUrl,
                };
                setDesigns((prev) => [next, ...prev]);
                setPageNumber(1);
              }
        }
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