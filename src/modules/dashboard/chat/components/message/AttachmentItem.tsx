"use client";

import Image from "next/image";
import { IconFile } from "icons";
import { formatFileSize } from "st/utils/parser";
import { MessageAttachment } from "../../types/chat";
import { splitForHighlight } from "../../utils/messageSearch";
import { isImageAttachment } from "../../utils/voice";

const AttachmentItem = ({
  attachment: a,
  search,
}: {
  attachment: MessageAttachment;
  search?: string;
}) => {
  const isImage = isImageAttachment(a);
  const name = search?.trim()
    ? splitForHighlight(a.originalName, search).map((part, index) =>
        part.match ? (
          <mark
            key={`${part.text}-${index}`}
            className="bg-surface-brandMuted text-font-default rounded-sm"
          >
            {part.text}
          </mark>
        ) : (
          <span key={`${part.text}-${index}`}>{part.text}</span>
        ),
      )
    : a.originalName;

  if (isImage) {
    return (
      <a
        href={a.url}
        target="_blank"
        rel="noreferrer"
        className="border-border-default bg-surface-defaultWhite rounded-12r block overflow-hidden border"
      >
        <div className="relative aspect-4/3 w-full max-w-56 overflow-hidden sm:max-w-64">
          <Image
            src={a.url}
            alt={a.originalName}
            fill
            sizes="(max-width: 640px) 224px, 256px"
            className="object-cover"
          />
        </div>
        <div className="gap-2x px-12x py-8x flex min-w-0 flex-col">
          <span dir="auto" className="body-xs text-font-default truncate">
            {name}
          </span>
          <span dir="ltr" className="body-xs text-font-neutral self-start">
            {formatFileSize(a.size)}
          </span>
        </div>
      </a>
    );
  }

  return (
    <a
      href={a.url}
      target="_blank"
      rel="noreferrer"
      className="gap-8x border-border-default bg-surface-defaultWhite rounded-8r flex items-center border p-3"
    >
      <IconFile width={24} height={24} className="text-font-brand shrink-0" />
      <div className="flex min-w-0 flex-1 flex-col">
        <span dir="auto" className="body-base text-font-default truncate">
          {name}
        </span>
        <span dir="ltr" className="body-xs text-font-neutral self-start">
          {formatFileSize(a.size)}
        </span>
      </div>
    </a>
  );
};

export default AttachmentItem;
