"use client";

import { useEffect, type RefObject } from "react";
import Button from "st/components/Button";
import FileUploadProvider, {
  type RestType,
} from "st/components/Form/FileUpload/FileUploadProvider";

interface RteImageUploadButtonProps {
  restType: RestType;
  onUploaded: (url: string) => void;
  triggerRef?: RefObject<HTMLButtonElement | null>;
  onUploadingChange?: (isUploading: boolean) => void;
}

/** آپلود تصویر RTE با FileUploadProvider (تریگر مخفی) */
const RteImageUploadButton = ({
  restType,
  onUploaded,
  triggerRef,
  onUploadingChange,
}: RteImageUploadButtonProps) => {
  return (
    <FileUploadProvider
      restType={restType}
      slug="/upload/image"
      acceptedFileTypes={["image/*"]}
      onSelect={(url) => {
        if (url) onUploaded(url);
      }}
    >
      {({ isUploading }) => (
        <UploadTrigger
          isUploading={isUploading}
          triggerRef={triggerRef}
          onUploadingChange={onUploadingChange}
        />
      )}
    </FileUploadProvider>
  );
};

function UploadTrigger({
  isUploading,
  triggerRef,
  onUploadingChange,
}: {
  isUploading: boolean;
  triggerRef?: RefObject<HTMLButtonElement | null>;
  onUploadingChange?: (isUploading: boolean) => void;
}) {
  useEffect(() => {
    onUploadingChange?.(isUploading);
    return () => onUploadingChange?.(false);
  }, [isUploading, onUploadingChange]);

  return (
    <Button
      ref={triggerRef}
      iconOnly
      color="ghost"
      size="sm"
      aria-label="درج تصویر"
      isPending={isUploading}
      isDisabled={isUploading}
      icon={<span aria-hidden />}
    />
  );
}

export default RteImageUploadButton;
