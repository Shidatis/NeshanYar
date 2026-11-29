import { cn, toJalali } from "st/utils/utils";
import { Message } from "../../types/chat";
import { splitForHighlight } from "../../utils/messageSearch";
import AttachmentItem from "./AttachmentItem";

export interface MessageBubbleProps {
  message: Message;
  isOwn: boolean;
  search?: string;
}

const HighlightedText = ({ text, search }: { text: string; search?: string }) => {
  if (!search?.trim()) return <>{text}</>;
  return (
    <>
      {splitForHighlight(text, search).map((part, index) =>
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
      )}
    </>
  );
};

const MessageBubble = ({ message, isOwn, search }: MessageBubbleProps) => (
  <div className={cn("flex", isOwn ? "justify-start" : "justify-end")}>
    <div
      className={cn(
        "p-16x gap-12x rounded-16r flex max-w-[85%] flex-col border md:max-w-[70%]",
        isOwn
          ? "bg-surface-defaultWhite border-border-default"
          : "bg-surface-brandSubtle border-border-brandSubtle",
      )}
    >
      {message.attachments.length > 0 && (
        <div className="gap-8x flex flex-col">
          {message.attachments.map((a) => (
            <AttachmentItem key={a.id} attachment={a} search={search} />
          ))}
        </div>
      )}

      {message.body && (
        <p className="body-base text-font-default break-words whitespace-pre-wrap">
          <HighlightedText text={message.body} search={search} />
        </p>
      )}
      <p className="body-xs text-font-neutral">
        {toJalali(message.createdAt, true, false, true)}
      </p>
    </div>
  </div>
);
export default MessageBubble;
