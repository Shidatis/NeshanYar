import { cn, toJalali } from "st/utils/utils";

export interface MessageBubbleProps {
  text: string;
  createdAt: string;
  isOwn: boolean;
}

const MessageBubble = ({ text, createdAt, isOwn }: MessageBubbleProps) => {
  return (
    <div
      className={cn(
        "p-16x gap-12x rounded-16r flex flex-col border",
        isOwn
          ? "bg-surface-defaultWhite border-border-default rounded-tr-4r"
          : "bg-surface-brandSubtle border-border-brandSubtle rounded-tl-4r",
      )}
    >
      <p className="body-base text-font-default">{text}</p>
      <p className="body-xs text-font-neutral">
        {toJalali(createdAt, true, false, true)}
      </p>
    </div>
  );
};

export default MessageBubble;
