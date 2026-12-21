"use client";

import React from "react";
import { Pressable } from "react-aria-components";
import FieldFrame from "st/components/Form/FieldFrame";
import Spinner from "st/components/Spinner";
import { useToast } from "st/hooks/useToast";
import { DefaultFieldProps } from "st/types/elementTypes";
import { cn } from "st/utils/utils";
import FileUploadProvider, {
  RestType,
  SelectedFileInfo,
  SlugType,
  type UploadedFileAttachment,
} from "./FileUploadProvider";
import ImageDisplay from "./ImageDisplay";

export type { UploadedFileAttachment };

interface FileInputProps extends DefaultFieldProps {
  value?: string | string[] | UploadedFileAttachment | null;
  buttonText?: string;
  multiple?: boolean;
  onChange: (
    data?: string | string[] | UploadedFileAttachment | null,
  ) => void;
  fullData?: boolean;
  restType: RestType;
  acceptedFileTypes?: string[];
  slug?: SlugType;
  showAcceptedLabel?: boolean;
  mode?: "default" | "copy-link";
  hasStar?: boolean;
  starColor?: "primary" | "accent" | "error" | "warning" | "info" | "success";
  maxCount?: number;
  showImage?: boolean;
  buttonTextClassName?: string;
  customDisplayImage?: React.ReactElement<any>;
  customTrigger?: React.ReactNode;
  dividerAxis?: "vertical" | "horizontal";
}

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

const FileInput: React.FC<FileInputProps> = ({
  buttonText = "بارگذاری فایل",
  buttonTextClassName,
  value,
  onChange,
  isDisabled,
  label,
  Right,
  Left,
  state = isDisabled ? "disabled" : "default",
  size,
  groupClassName,
  groupOnClick,
  fieldFrameClassName,
  errorMessage,
  description,
  descriptionClassName,
  showAcceptedLabel,
  className,
  hasSub,
  placeholder,
  restType,
  multiple,
  acceptedFileTypes,
  slug,
  mode = "default",
  hasStar,
  hasClear,
  clearValue,
  maxCount,
  showImage = true,
  customDisplayImage,
  customTrigger,
  dividerAxis = "horizontal",
  fullData = false,
}) => {
  const { showToast } = useToast();

  const attachmentValue =
    value && typeof value === "object" && !Array.isArray(value) ? value : null;
  const stringValue = typeof value === "string" ? value : null;
  const currentList = Array.isArray(value)
    ? value
    : stringValue
      ? [stringValue]
      : [];
  const isAtMaxCount =
    multiple && maxCount != null && currentList.length >= maxCount;

  const acceptedTypesLabel =
    acceptedFileTypes && acceptedFileTypes.length
      ? acceptedFileTypes
          .map((type) => type.split("/")[1]?.toUpperCase() ?? type)
          .join(" - ")
      : "";

  const displayName =
    attachmentValue?.originalName ||
    (stringValue
      ? decodeURIComponent(stringValue.split("?")[0].split("/").pop() ?? "")
      : undefined);

  const handleSelect = (
    data?: string | null,
    fileData?: SelectedFileInfo | null,
  ) => {
    if (data == null) {
      onChange(undefined);
      return;
    }

    if (fullData) {
      if (!fileData) return;
      onChange(toAttachment(data, fileData));
      return;
    }

    if (mode === "copy-link") {
      void handleCopyLink(data);
    }

    if (multiple) {
      if (maxCount != null && currentList.length >= maxCount) {
        showToast({
          type: "error",
          content: `حداکثر ${maxCount} تصویر می‌توانید آپلود کنید`,
          duration: 2000,
        });
        return;
      }

      onChange([...currentList, data]);
      return;
    }

    onChange(data);
  };

  const handleCopyLink = async (link: string) => {
    try {
      await navigator.clipboard.writeText(link);
      showToast({
        type: "success",
        content: "لینک تصویر کپی شد",
        duration: 1500,
      });
    } catch {
      showToast({
        type: "error",
        content: "کپی لینک انجام نشد",
        duration: 2000,
      });
    }
  };
  return (
    <div
      className={cn(
        customTrigger ? "w-fit" : "gap-2x flex w-full flex-col",
        className,
      )}
    >
      <FieldFrame
        label={label}
        Right={Right}
        Left={Left}
        state={state}
        size={size}
        groupOnClick={groupOnClick}
        groupClassName={groupClassName}
        fieldFrameClassName={fieldFrameClassName}
        description={description}
        descriptionClassName={descriptionClassName}
        errorMessage={errorMessage}
        hasSub={value ? !!errorMessage : hasSub}
        hasStar={hasStar}
        hasClear={hasClear}
        clearValue={clearValue}
        groupOnMouseDownCapture={(e) => {
          e.preventDefault();
          e.stopPropagation();

          const trigger = e.currentTarget.querySelector(
            '[aria-roledescription="upload"]',
          ) as HTMLElement | null;

          trigger?.click();
        }}
      >
        <FileUploadProvider
          onSelect={handleSelect}
          restType={restType}
          slug={slug}
          acceptedFileTypes={acceptedFileTypes}
          isDropZoneDisabled={isAtMaxCount}
        >
          {({ isUploading,selectedFile }) => (
            <>
              {customTrigger ? (
                <div className="relative w-fit">
                  {customTrigger}
                  <span
                    aria-roledescription="upload"
                    className={cn(
                      "absolute inset-0 cursor-pointer",
                      isUploading || isDisabled || isAtMaxCount
                        ? "pointer-events-none opacity-0"
                        : "opacity-0",
                    )}
                  />
                </div>
              ) : (
                <>
                  <Pressable
                    isDisabled={isUploading || isDisabled || isAtMaxCount}
                  >
                    <span
                      className={cn(
                        "text-font-neutral pb-8x w-full md:pb-0",
                        dividerAxis === "vertical" ? "border-b-0" : "",
                      )}
                    >
                      {selectedFile?.name ||
                        displayName ||
                        placeholder ||
                        "انتخاب فایل"}
                    </span>
                  </Pressable>
                  <Pressable
                    isDisabled={isUploading || isDisabled || isAtMaxCount}
                  >
                    <span
                      className={cn(
                        "border-border-strong ps-8x text-font-neutral hover:text-font-default hover:border-border-default flex shrink-0 transition-colors items-center justify-center border-s text-center",
                        buttonTextClassName,
                        dividerAxis === "vertical" ? "ps-8x border-s" : "",
                        isUploading || isAtMaxCount
                          ? "cursor-not-allowed opacity-50"
                          : "cursor-pointer",
                      )}
                      aria-roledescription="upload"
                    >
                      {isUploading ? (
                        <Spinner className="h-6 w-6" />
                      ) : (
                        buttonText
                      )}
                    </span>
                  </Pressable>
                </>
              )}
            </>
          )}
        </FileUploadProvider>
      </FieldFrame>

      <div className="pt-16x w-full">
        {Array.isArray(value) && showImage && (
          <div className="gap-16x flex flex-col">
            {label && (
              <p className="body-base text-font-default">{label}</p>
            )}
            <ImageDisplay
              // label={label as string}
              hrefs={value}
              isMultiple={multiple}
              handleDelete={(href) => {
                const list = value.filter((it) => it !== href);
                onChange(list.length ? list : undefined);
              }}
              onReplace={(oldHref, newHref) => {
                const list = value.map((it) => (it === oldHref ? newHref : it));
                onChange(list.length ? list : undefined);
              }}
              acceptedFileTypes={acceptedFileTypes}
              slug={slug}
              restType={restType}
            />
          </div>
        )}
        {value && typeof value === "string" && showImage && (
          <ImageDisplay
            label={label as string}
            hrefs={[value]}
            isMultiple={multiple}
            handleDelete={() => onChange(undefined)}
            onReplace={(_, newHref) => onChange(newHref)}
            acceptedFileTypes={acceptedFileTypes}
            slug={slug}
            restType={restType}
          />
        )}
      </div>
      {/* {showImage && (
        <div className="pt-16x w-full">
          {Array.isArray(value) && (
            <div className="gap-16x flex flex-col">
              <ImageDisplayText
                hrefs={value}
                handleDelete={(href) => {
                  const list = value.filter((it) => it !== href);
                  onChange(list.length ? list : undefined);
                }}
              />
            </div>
          )}
          {value && typeof value === "string" && (
            <ImageDisplayText
              hrefs={[value]}
              handleDelete={() => onChange(undefined)}
            />
          )}
        </div>
      )} */}
      {customDisplayImage &&
        React.cloneElement(customDisplayImage, {
          handleDelete: (href?: string) => {
            if (Array.isArray(value)) {
              const list = value.filter((it) => it !== href);
              onChange(list.length ? list : undefined);
            } else onChange(undefined);
          },
          hrefs: Array.isArray(value) ? value : value ? [value] : [],
        })}
      {!value && !!acceptedTypesLabel && showAcceptedLabel && (
        <p className="body-xs text-font-error">
          فرمت های مجاز: {acceptedTypesLabel}
        </p>
      )}
    </div>
  );
};

export default FileInput;
