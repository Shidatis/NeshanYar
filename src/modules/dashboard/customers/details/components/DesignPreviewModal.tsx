"use client";

import { IconDownload } from "icons";
import { useState } from "react";
import Button from "st/components/Button";
import { ResponsiveModal } from "st/components/Modal";

type Props = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  imageSrc: string;
  fileName: string;
};

const triggerDownload = (href: string, fileName: string) => {
  const link = document.createElement("a");
  link.href = href;
  link.download = fileName;
  link.click();
};

const DesignPreviewModal = ({
  isOpen,
  onOpenChange,
  title,
  imageSrc,
  fileName,
}: Props) => {
  const [isDownloading, setIsDownloading] = useState(false);

  const handleDownload = async () => {
    if (!imageSrc) return;
    setIsDownloading(true);
    try {
      const response = await fetch(imageSrc);
      if (!response.ok) throw new Error(String(response.status));
      const objectUrl = URL.createObjectURL(await response.blob());
      triggerDownload(objectUrl, fileName);
      URL.revokeObjectURL(objectUrl);
    } catch {
      window.open(imageSrc, "_blank", "noopener,noreferrer");
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <ResponsiveModal
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      modalName={title}
      desktopModalClassName="w-[446px] max-w-[90vw] p-0! rounded-16r border border-border-subtle overflow-hidden shadow-none"
      sheetModalClassName="px-0! pb-0! pt-8x!"
      dialogClassName="gap-0"
    >
      <div className="bg-surface-default mt-8x relative aspect-[650/300] w-full overflow-hidden md:mt-0">
        {imageSrc ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            loading="lazy"
            decoding="async"
            src={imageSrc}
            alt={title}
            className="absolute inset-0 h-full w-full object-contain"
          />
        ) : null}
      </div>
      <div className="gap-16x p-16x flex flex-wrap items-center justify-between">
        <h5 className="heading-b5 text-font-default min-w-0 flex-1">{title}</h5>
        <Button
          iconLeft={<IconDownload />}
          isPending={isDownloading}
          isDisabled={!imageSrc}
          onPress={handleDownload}
        >
          دانلود تصویر
        </Button>
      </div>
    </ResponsiveModal>
  );
};

export default DesignPreviewModal;
