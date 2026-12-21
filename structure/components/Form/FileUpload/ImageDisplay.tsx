"use client";

import { cn } from "st/utils/utils";
import FileUploadProvider, { RestType, SlugType } from "./FileUploadProvider";
import Button from "st/components/Button";
import Image from "next/image";
import { useToast } from "st/hooks/useToast";
import { IconEye } from "icons";

const ImageDisplay = ({
  hrefs = [],
  handleDelete,
  // label,
  className,
  onReplace,
  acceptedFileTypes = ["image/png", "image/jpeg", "image/webp"],
  slug = "/upload/file",
  restType = "ticket",
  mode = "default",
  isMultiple = false,
  gridClassName,
  gridFullSize = false,
}: {
  hrefs?: string[];
  handleDelete?: (href: string) => void;
  label?: string;
  className?: string;
  onReplace?: (oldHref: string, newHref: string) => void;
  acceptedFileTypes?: string[];
  slug?: SlugType;
  restType?: RestType;
  mode?: "default" | "copy-link";
  isMultiple?: boolean;
  gridClassName?: string;
  gridFullSize?: boolean;
}) => {
  const { showToast } = useToast();

  const handleCopyLink = async (href: string) => {
    try {
      await navigator.clipboard.writeText(href);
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
    <div className={cn("gap-8x flex w-full flex-col", className)}>
      {/* {label && <p className="body-base text-font-default">{label}</p>} */}
      <div
        className={cn(
          isMultiple
            ? "gap-8x grid w-full grid-cols-2 md:flex md:flex-row md:items-center md:overflow-x-auto"
            : "gap-8x flex w-full flex-wrap items-center",
          gridClassName,
        )}
      >
        {!hrefs?.length && (
          <div
            className={cn(
              isMultiple
                ? "w-full min-w-0 md:w-auto md:shrink-0"
                : "w-full min-w-0",
            )}
          >
            <div
              className={cn(
                "rounded-8r relative flex h-25 items-center justify-center overflow-hidden",
                "w-full max-w-25",
                gridFullSize && "w-full",
                "bg-[linear-gradient(45deg,#e5e7eb_25%,transparent_25%),linear-gradient(-45deg,#e5e7eb_25%,transparent_25%),linear-gradient(45deg,transparent_75%,#e5e7eb_75%),linear-gradient(-45deg,transparent_75%,#e5e7eb_75%)]",
                "bg-[length:40px_40px]",
                "bg-[position:0_0,0_20px,20px_-20px,-20px_0px]",
                "bg-white",
              )}
            />
          </div>
        )}
        {hrefs?.map((it, ix) => (
          <div
            key={ix + "-image" + it}
            className={cn(
              isMultiple
                ? "w-full min-w-0 md:w-auto md:shrink-0"
                : "w-full min-w-0",
            )}
          >
            <div
              className={cn(
                "group rounded-8r bg-surface-default relative flex h-25 items-center overflow-hidden",
                isMultiple ? "w-full md:w-50" : " w-full  md:w-60",
                gridFullSize && "w-full",
              )}
            >
              <Image
                src={it}
                alt="uploaded-image"
                fill
                className={cn(
                  "h-full w-full object-center",
                  isMultiple ? "aspect-3/2 object-cover" : "object-cover ",
                )}
              />
              <a
                href={it}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="باز کردن تصویر در تب جدید"
                className="absolute inset-0 z-10 flex items-center justify-center bg-black/40 opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100"
              >
                <span className="rounded-8r body-xs text-accent-800 gap-4x px-12x py-8x bg-accent-200 flex items-center">
                  <IconEye width={16} height={16} />
                </span>
              </a>
              <div
                className={cn(
                  "absolute z-20 flex ",
                  isMultiple
                    ? "gap-4x p-4x inset-y-0 start-0 flex-col justify-end sm:flex-row sm:items-end sm:justify-between"
                    : "gap-8x p-8x inset-x-0 bottom-2 flex-row items-center justify-between",
                )}
              >
                {mode === "copy-link" ? (
                  <Button
                    variant="outlined"
                    color="ghost"
                    type="button"
                    className="px-16x body-xs py-1"
                    onPress={() => handleCopyLink(it)}
                  >
                    کپی لینک تصویر
                  </Button>
                ) : (
                  <>
                    {onReplace && (
                      <FileUploadProvider
                        onSelect={(newHref) => onReplace(it, newHref)}
                        restType={restType}
                        slug={slug}
                        acceptedFileTypes={acceptedFileTypes}
                      >
                        {({ isUploading }) => (
                          <Button
                            variant="default"
                            color="ghost"
                            type="button"
                            size="sm"
                            isDisabled={isUploading}
                            shape="default"
                            className={cn(
                              isUploading && "cursor-wait opacity-60",
                            )}
                          >
                            تغییر تصویر
                          </Button>
                        )}
                      </FileUploadProvider>
                    )}

                    {handleDelete && (
                      <Button
                        variant="outlined"
                        color="error"
                        type="button"
                        size="sm"
                        aria-label="remove file"
                        onPress={() => handleDelete(it)}
                        shape="default"
                      >
                        حذف تصویر
                      </Button>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ImageDisplay;
