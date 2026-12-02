"use client";

import React from "react";
import Image from "next/image";
import { Pressable } from "react-aria-components";
import FileUploadProvider, {
  SelectedFileInfo,
  UploadedFileAttachment,
} from "st/components/Form/FileUpload/FileUploadProvider";
import Button from "st/components/Button";
import Spinner from "st/components/Spinner";
import { IconFile } from "icons";

type LoanDocumentsUploadProps = {
  label?: string;
  value?: UploadedFileAttachment[];
  onChange: (value: UploadedFileAttachment[] | undefined) => void;
  errorMessage?: string;
  isDisabled?: boolean;
  maxCount?: number;
  acceptedFileTypes?: string[];
};

const toAttachment = (
  url: string,
  fileData: SelectedFileInfo,
): UploadedFileAttachment => ({
  key: fileData.key ?? "",
  url,
  originalName: fileData.originalName ?? fileData.name,
  mimeType: fileData.mimeType ?? fileData.type,
  size:
    typeof fileData.size === "number"
      ? fileData.size
      : Number(fileData.size) || 0,
});

const LoanDocumentsUpload = ({
  label,
  value = [],
  onChange,
  errorMessage,
  isDisabled = false,
  maxCount = 10,
  acceptedFileTypes = ["image/png", "image/jpeg"],
}: LoanDocumentsUploadProps) => {
  const isAtMaxCount = value.length >= maxCount;
  const isUploadDisabled = isDisabled || isAtMaxCount;

  const handleDelete = (target: UploadedFileAttachment) => {
    const list = value.filter((it) => it.url !== target.url);
    onChange(list.length ? list : undefined);
  };

  return (
    <div className="gap-8x flex w-full min-w-0 flex-col">
      {label && (
        <span className="field-frame-label heading-b6 text-font-default select-none">
          {label}
        </span>
      )}

      <FileUploadProvider
        restType="product"
        slug="/upload/file"
        useDropZone
        acceptedFileTypes={acceptedFileTypes}
        isDropZoneDisabled={isUploadDisabled}
        onSelect={(url, fileData) =>
          onChange([...value, toAttachment(url, fileData)])
        }
      >
        {({ isUploading }) => (
          <Pressable isDisabled={isUploadDisabled || isUploading}>
            <div
              className={
                "border-border-brandSubtle bg-surface-brandSubtle rounded-8r gap-8x p-16x flex min-h-[120px] w-full flex-col items-center justify-center border border-dashed text-center " +
                (isUploadDisabled
                  ? "cursor-not-allowed opacity-50"
                  : "cursor-pointer")
              }
            >
              {isUploading ? (
                <>
                  <Spinner className="h-6 w-6" />
                  <span className="body-base text-font-brand">
                    در حال بارگذاری فایل…
                  </span>
                </>
              ) : (
                <>
                  <span className="body-base text-font-brand">
                    فایل‌های خود را اینجا رها کنید
                  </span>
                  <span className="body-xs text-font-neutral">
                    یا برای انتخاب فایل کلیک کنید
                  </span>
                </>
              )}
            </div>
          </Pressable>
        )}
      </FileUploadProvider>

      {!value.length && (
        <p className="body-xs text-font-neutral">
          فرمت‌های مجاز:{" "}
          {acceptedFileTypes
            .map((type) => type.split("/")[1]?.toUpperCase() ?? type)
            .join(" - ")}
        </p>
      )}

      {value.length > 0 && (
        <div className="gap-8x flex flex-col">
          {value.map((file) => {
            const isImage = file.mimeType?.startsWith("image/");
            return (
              <div
                key={file.key || file.url}
                className="rounded-8r border-border-subtle bg-surface-defaultWhite p-8x gap-12x flex items-center border"
              >
                {isImage ? (
                  <div className="rounded-8r relative h-16 w-16 shrink-0 overflow-hidden">
                    <Image
                      src={file.url}
                      alt={file.originalName}
                      fill
                      className="object-cover"
                    />
                  </div>
                ) : (
                  <div className="rounded-8r bg-surface-brandSubtle text-font-brand flex h-16 w-16 shrink-0 items-center justify-center">
                    <IconFile width={24} height={24} />
                  </div>
                )}
                <a
                  href={file.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="body-base text-font-default min-w-0 flex-1 break-all"
                >
                  {file.originalName}
                </a>
                <Button
                  type="button"
                  variant="outlined"
                  color="error"
                  size="sm"
                  aria-label="حذف فایل"
                  onPress={() => handleDelete(file)}
                >
                  حذف
                </Button>
              </div>
            );
          })}
        </div>
      )}

      {errorMessage && (
        <p role="alert" className="field-frame-error caption-sm text-font-error!">
          {errorMessage}
        </p>
      )}
    </div>
  );
};

export default LoanDocumentsUpload;
