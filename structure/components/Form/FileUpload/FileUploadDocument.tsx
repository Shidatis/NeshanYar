"use client";

import React from "react";
import { Pressable } from "react-aria-components";
import Button from "st/components/Button";
import FileUploadProvider, { RestType } from "./FileUploadProvider";
import ImageDisplay from "./ImageDisplay";
// import ImageDisplay from "./ImageDisplay";

interface FileUploadDocumentProps {
  value?: string[];
  onChange: (images?: string[]) => void;
  className?: string;
  restType: RestType;
  maxCount?: number;
}

const FileUploadDocument: React.FC<FileUploadDocumentProps> = ({
  value,
  onChange,
  className,
  restType,
  maxCount = 1,
}) => {
  const handleDelete = (href: string) => {
    const filteredImages = (value ?? []).filter((it) => it !== href);
    onChange(filteredImages);
  };

  return (
    <div className="flex w-full flex-col gap-2">
      <FileUploadProvider
        onSelect={(image) => onChange([...(value ?? []), image])}
        restType={restType}
        acceptedFileTypes={["image/png", "image/jpeg"]}
      >
        <Pressable>
          <Button
            color="ghost"
            className={className}
            isDisabled={value.length >= maxCount}
            shape="default"
            variant="outlined"
          >
            پیوست فایل
          </Button>
        </Pressable>
      </FileUploadProvider>
      <ImageDisplay hrefs={value} handleDelete={handleDelete} />
    </div>
  );
};

export default FileUploadDocument;
