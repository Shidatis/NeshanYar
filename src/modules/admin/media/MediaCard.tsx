"use client";

import Image from "next/image";
import Badge from "st/components/Badge";
import Button from "st/components/Button";
import { useToast } from "st/hooks/useToast";
import { cn } from "st/utils/utils";

export type MediaCardProps = {
  title: string;
  imageSrc: string;
  imageAlt?: string;
  mediaType?: "image" | "video";
  typeLabel?: string;
  date: string;
  fileSize: string;
  fileName: string;
  pageLabel: string;
  categoryLabel: string;
  link?: string;
  className?: string;
  onCopyLink?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
};

const copyText = async (value: string) => {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(value);
    return;
  }
  throw new Error("Clipboard unavailable");
};

const MediaCard = ({
  title,
  imageSrc,
  imageAlt = "",
  mediaType = "image",
  typeLabel = "ویدیو",
  date,
  fileSize,
  fileName,
  pageLabel,
  categoryLabel,
  link,
  className,
  onCopyLink,
  onEdit,
  onDelete,
}: MediaCardProps) => {
  const { showToast } = useToast();
  const meta = [date, fileSize, fileName].filter(Boolean).join(" · ");
  const isVideo = mediaType === "video";

  const handleCopyLink = async () => {
    if (onCopyLink) {
      onCopyLink();
      return;
    }
    if (!link) return;
    try {
      await copyText(link);
      showToast({ content: "لینک کپی شد", type: "success" });
    } catch {
      showToast({ content: "کپی لینک انجام نشد", type: "error" });
    }
  };

  return (
    <article
      className={cn(
        "border-border-subtle bg-surface-defaultWhite rounded-16r flex w-full max-w-90 flex-col overflow-hidden border",
        className,
      )}
    >
      <div className="relative aspect-16/10 w-full shrink-0 overflow-hidden bg-surface-subtle">
        {isVideo ? (
          <video
            src={imageSrc}
            className="absolute inset-0 h-full w-full object-cover"
            muted
            playsInline
            preload="metadata"
          />
        ) : (
          <Image
            src={imageSrc}
            alt={imageAlt || title}
            fill
            sizes="360px"
            className="object-cover"
            unoptimized
          />
        )}
        <Badge
          variant="filled"
          color="primary"
          size="sm"
          className="top-12x inset-s-12x absolute z-10 border-0 bg-white shadow-sm"
        >
          {typeLabel}
        </Badge>
      </div>

      <div className="gap-12x p-16x flex flex-col">
        <div className="gap-8x flex flex-col">
          <h3 className="heading-b6 text-font-default">{title}</h3>
          <p className="body-base text-font-neutral">{meta}</p>
        </div>

        <div className="gap-8x flex flex-wrap">
          <Badge variant="filled" color="primary" size="sm">
            صفحه: {pageLabel}
          </Badge>
          <Badge variant="filled" color="info" size="sm">
            دسته‌بندی: {categoryLabel}
          </Badge>
        </div>
      </div>

      <div className="border-border-subtle border-t" />

      <div className="gap-8x p-16x flex flex-wrap items-center sm:flex-nowrap">
        <Button
          color="ghost"
          size="md"
          className="bg-surface-subtle"
          onPress={handleCopyLink}
          isDisabled={!link && !onCopyLink}
        >
          کپی لینک
        </Button>
        <Button
          color="ghost"
          size="md"
          className="bg-surface-subtle"
          onPress={onEdit}
        >
          جزئیات و ویرایش
        </Button>
        <Button
          color="error"
          size="md"
          className="sm:ms-auto"
          onPress={onDelete}
        >
          حذف
        </Button>
      </div>
    </article>
  );
};

export default MediaCard;
