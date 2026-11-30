"use client";

import type { RefObject } from "react";
import Button from "st/components/Button";
import FileUploadProvider, {
  type RestType,
} from "st/components/Form/FileUpload/FileUploadProvider";

interface RteImageUploadButtonProps {
  restType: RestType;
  onUploaded: (url: string) => void;
  /** برای تریگر از دکمهٔ native جودیت */
  triggerRef?: RefObject<HTMLButtonElement>;
}

/** آپلود تصویر RTE با FileUploadProvider (تریگر مخفی) */
const RteImageUploadButton = ({
  restType,
  onUploaded,
  triggerRef,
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
      )}
    </FileUploadProvider>
  );
};

export default RteImageUploadButton;
