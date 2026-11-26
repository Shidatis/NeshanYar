"use client";

import { useApiMutation } from "st/hooks/useApi";
import React, { ReactNode, useState } from "react";
import {
  composeRenderProps,
  DropZone,
  DropZoneRenderProps,
  FileTrigger,
} from "react-aria-components";

type DropZoneClassNameType = string | ((props: DropZoneRenderProps) => string);

export interface SelectedFileInfo {
  name: string;
  size: string | number;
  type: string;
  url?: string;
  key?: string;
  originalName?: string;
  mimeType?: string;
}

/** شکل کامل فایل آپلودشده مطابق ریسپانس بک‌اند */
export type UploadedFileAttachment = {
  key: string;
  url: string;
  originalName: string;
  mimeType: string;
  size: number;
};

export type RestType = "ticket" | "profile" | "category" | "product" | "blog";
export type SlugType = "/upload/image" | "/upload/file";

interface FileUploadProviderProps {
  children:
    | ReactNode
    | ((props: {
        isUploading: boolean;
        selectedFile: SelectedFileInfo | null;
      }) => ReactNode);
  useDropZone?: boolean;
  acceptedFileTypes?: string[];
  allowsMultiple?: boolean;
  onSelect: (imageUrl: string, fileData: SelectedFileInfo) => void;
  dropZoneClassName?: DropZoneClassNameType;
  restType: RestType;
  isDropZoneDisabled?: boolean;
  slug?: SlugType;
  allowdSlugs?: SlugType[];
}

const URLS: Record<string, SlugType> = {
  image: "/upload/image",
  file: "/upload/file",
};

const FileUploadProvider: React.FC<FileUploadProviderProps> = ({
  children,
  useDropZone = false,
  acceptedFileTypes = [],
  allowsMultiple = false,
  onSelect,
  dropZoneClassName,
  isDropZoneDisabled,
  slug = URLS.image,
  allowdSlugs,
  restType,
}) => {
  const [selectedFile, setSelectedFile] = useState<SelectedFileInfo | null>(
    null,
  );

  // const { mutate, isPending } = useApiMutation<{
  //   data?: {
  //     file?: {
  //       key?: string;
  //       url?: string;
  //       mimeType?: string;
  //       size?: number;
  //       originalName?: string;
  //     };
  //   };
  // }, FormData>({
  //   url: slug,
  //   method: "POST",
  //   scope: "admin",
  //   onSuccess: (realData) => {
  //     const uploadedFile = realData?.data?.file;
  //     const uploadedUrl = uploadedFile?.url;

  //     if (uploadedUrl && selectedFile) {
  //       const updatedFile = {
  //         ...selectedFile,
  //         url: uploadedUrl,
  //         key: uploadedFile?.key,
  //         name: uploadedFile?.originalName || selectedFile.name,
  //         size: String(uploadedFile?.size ?? selectedFile.size),
  //         type: uploadedFile?.mimeType || selectedFile.type,
  //       };
  //       setSelectedFile(updatedFile);
  //       onSelect(uploadedUrl, updatedFile);
  //     }
  //   },
  //   onError: (err) => {
  //     console.error("File upload failed:", err);
  //     setSelectedFile(null);
  //   },
  //   successMessage: "فایل با موفقیت آپلود شد",
  // });

  const { mutate, isPending } = useApiMutation<
    {
      data?: {
        key: string;
        mimeType: string;
        originalName: string;
        size: number;
        url: string;
      };
    },
    FormData
  >({
    url: slug,
    method: "POST",
    // params: {
    //   routParams: restType,
    // },
    onSuccess: (realData) => {
      const uploaded = realData?.data;
      if (!uploaded?.url || !selectedFile) return;

      const updatedFile: SelectedFileInfo = {
        ...selectedFile,
        url: uploaded.url,
        key: uploaded.key,
        name: uploaded.originalName || selectedFile.name,
        originalName: uploaded.originalName,
        size: uploaded.size,
        type: uploaded.mimeType || selectedFile.type,
        mimeType: uploaded.mimeType,
      };
      setSelectedFile(updatedFile);
      onSelect(uploaded.url, updatedFile);
    },
    onError: (err) => {
      console.error("File upload failed:", err);
      setSelectedFile(null);
    },
    successMessage: "فایل با موفقیت آپلود شد",
  });

  const handleFiles = (files: File[]) => {
    const file = files[0];
    if (!file) return;

    setSelectedFile({
      name: file.name,
      size: String(file.size),
      type: file.type,
    });

    let uploadSlug = slug;

    if (allowdSlugs?.length) {
      if (file.type.startsWith("image/") && allowdSlugs.includes(URLS.image)) {
        uploadSlug = URLS.image;
      } else if (allowdSlugs.includes(URLS.file)) {
        uploadSlug = URLS.file;
      }
    }

    const now = new Date();

    const parts = new Intl.DateTimeFormat("en-US-u-ca-persian", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).formatToParts(now);

    const get = (type) => parts.find((p) => p.type === type)?.value;

    const extension = file.name.split(".").pop();
    const fileName = `${get("year")}-${get("month")}-${get("day")}-${get("hour")}-${get("minute")}.${extension}`;

    const formData = new FormData();
    formData.append("file", file, fileName);
    if (restType) formData.append("folder", restType);
    mutate(formData, uploadSlug);
  };

  const dropZoneProps = {
    onDrop: async (e: any) => {
      const droppedFilesPromises = Array.from(e.items)
        .filter((item: any) => item.kind === "file")
        .map((item: any) => item.getFile());

      const droppedFiles = (await Promise.all(droppedFilesPromises)).filter(
        Boolean,
      ) as File[];

      handleFiles(droppedFiles);
    },
    allowsMultiple,
    isDisabled: isDropZoneDisabled || isPending,
    acceptedFileTypes,
  };

  const fileTriggerProps = {
    acceptedFileTypes,
    allowsMultiple,
    onSelect: (selectedFiles: FileList | null) => {
      if (!selectedFiles) return;
      handleFiles(Array.from(selectedFiles));
    },
  };

  const renderProps = {
    isUploading: isPending,
    selectedFile,
  };

  const content =
    typeof children === "function" ? children(renderProps) : children;

  if (useDropZone) {
    return (
      <DropZone
        {...dropZoneProps}
        className={composeRenderProps(
          dropZoneClassName,
          (className) => className ?? "",
        )}
      >
        <FileTrigger {...fileTriggerProps}>{content}</FileTrigger>
      </DropZone>
    );
  }

  return <FileTrigger {...fileTriggerProps}>{content}</FileTrigger>;
};

export default FileUploadProvider;
