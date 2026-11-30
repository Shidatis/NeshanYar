import { IconFile } from "icons";
import { MessageAttachment } from "../../types/chat";
import { formatFileSize } from "st/utils/parser";
import { splitForHighlight } from "../../utils/messageSearch";

const AttachmentItem = ({
  attachment: a,
  search,
}: {
  attachment: MessageAttachment;
  search?: string;
}) => (
  <a
    href={a.url}
    target="_blank"
    rel="noreferrer"
    className="gap-8x border-border-default bg-surface-defaultWhite rounded-8r flex items-center border p-3"
  >
    <IconFile width={24} height={24} className="text-font-brand shrink-0" />
    <div className="flex min-w-0 flex-1 flex-col">
      <span dir="auto" className="body-base text-font-default truncate">
        {search?.trim()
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
          : a.originalName}
      </span>
      <span dir="ltr" className="body-xs text-font-neutral self-start">
        {formatFileSize(a.size)}
      </span>
    </div>
  </a>
);

export default AttachmentItem;
