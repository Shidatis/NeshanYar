"use client";

import DesignFollowUpsModal, {
  type DesignFollowUp,
} from "@/modules/dashboard/customers/details/components/DesignFollowUpsModal";
import { IconImport } from "icons";
import Image from "next/image";
import { useMemo, useRef, useState } from "react";
import Button from "st/components/Button";
import { TablePagination } from "st/components/Table";
import { toJalali } from "st/utils/utils";

type DesignVersion = {
  id: string;
  title: string;
  designedAt: string;
  fileName: string;
  imageSrc: string;
};

const PAGE_SIZE = 6;

const INITIAL_DESIGNS: DesignVersion[] = [
  {
    id: "design-1",
    title: "نسخه ۱ طراحی تابلو سردر فروشگاه آریا",
    designedAt: "2026-07-11T10:00:00.000Z",
    fileName: "Design2.svg",
    imageSrc: "/images/design-versions/design-1.png",
  },
  {
    id: "design-2",
    title: "نسخه ۱ طراحی تابلو سردر فروشگاه آریا",
    designedAt: "2026-07-11T09:00:00.000Z",
    fileName: "Design2.svg",
    imageSrc: "/images/design-versions/design-2.png",
  },
];

const INITIAL_FOLLOW_UPS: Record<string, DesignFollowUp[]> = {
  "design-1": [
    {
      id: "fu-1",
      title: "تغییر رنگ طرح",
      description: "مشتری از رنگ طرح خوشش نیامد و طرح را تغییر داد.",
      createdAt: "2026-08-01T10:00:00.000Z",
    },
    {
      id: "fu-2",
      title: "اشتباه طراحی",
      description: "در طراحی حروف اشتباه وجود داشت.",
      createdAt: "2026-07-01T10:00:00.000Z",
    },
    {
      id: "fu-3",
      title: "تغییر",
      description: "طرح تغییر کرد.",
      createdAt: "2026-06-01T10:00:00.000Z",
    },
  ],
};

const DesignVersionCard = ({
  item,
  onOpenFollowUps,
}: {
  item: DesignVersion;
  onOpenFollowUps: (item: DesignVersion) => void;
}) => (
  <article className="border-border-subtle bg-surface-defaultWhite gap-8x p-16x rounded-12r flex min-w-0 flex-col border">
    <div className="rounded-8r relative aspect-240/200 h-[200px] w-full overflow-hidden">
      <Image
        src={item.imageSrc}
        alt={item.title}
        fill
        className="object-cover"
        sizes="(max-width: 768px) 100vw, 360px"
      />
      <div className="absolute inset-0 bg-black/20" aria-hidden />
    </div>

    <div className="border-border-subtle pb-12x pt-8x border-b border-dashed">
      <h6 className="heading-6 text-font-default text-start">{item.title}</h6>
    </div>

    <div className="body-base flex w-full flex-col">
      <div className="gap-8x py-8x flex w-full items-start justify-between">
        <p className="heading-6 text-font-neutral min-w-0 flex-1 text-start">
          تاریخ طراحی
        </p>
        <p className="text-font-default shrink-0 whitespace-nowrap">
          {item.designedAt ? toJalali(item.designedAt) : "—"}
        </p>
      </div>
      <div className="gap-8x py-8x flex w-full items-start justify-between">
        <p className="heading-6 text-font-neutral min-w-0 flex-1 text-start">
          نام فایل
        </p>
        <p className="text-font-default shrink-0 whitespace-nowrap">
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

const DesignVersions = () => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [designs, setDesigns] = useState(INITIAL_DESIGNS);
  const [pageNumber, setPageNumber] = useState(1);
  const [followUpsByDesign, setFollowUpsByDesign] =
    useState<Record<string, DesignFollowUp[]>>(INITIAL_FOLLOW_UPS);
  const [activeDesign, setActiveDesign] = useState<DesignVersion | null>(null);

  const pageItems = useMemo(() => {
    const start = (pageNumber - 1) * PAGE_SIZE;
    return designs.slice(start, start + PAGE_SIZE);
  }, [designs, pageNumber]);

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const objectUrl = URL.createObjectURL(file);
    const next: DesignVersion = {
      id: `design-${Date.now()}`,
      title: file.name.replace(/\.svg$/i, "") || "طرح جدید",
      designedAt: new Date().toISOString(),
      fileName: file.name,
      imageSrc: objectUrl,
    };

    setDesigns((prev) => [next, ...prev]);
    setPageNumber(1);
    event.target.value = "";
  };

  return (
    <div className="gap-16x flex min-w-0 flex-col">
      <div className="flex w-full items-center justify-end">
        <input
          ref={fileInputRef}
          type="file"
          accept=".svg,image/svg+xml"
          className="hidden"
          onChange={handleFileChange}
        />
        <Button
          color="secondary"
          iconLeft={<IconImport />}
          onPress={handleUploadClick}
        >
          بارگذاری فایل svg
        </Button>
      </div>

      {pageItems.length === 0 ? (
        <div className="border-border-subtle rounded-12r gap-8x p-32x flex flex-col items-center justify-center border text-center">
          <h6 className="heading-b6 text-font-default">طرحی ثبت نشده</h6>
          <p className="body-base text-font-neutral">
            با بارگذاری فایل SVG، نسخه‌های طراحی اینجا نمایش داده می‌شوند.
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
