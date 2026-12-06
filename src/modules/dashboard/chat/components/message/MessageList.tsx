"use client";
import { Fragment, useLayoutEffect, useMemo, useRef } from "react";
import type { AuthorSide, Message } from "../../types/chat";
import { dayLabel, groupMessagesByDay } from "../../utils/MessageDays";
import { filterMessagesBySearch } from "../../utils/messageSearch";
import MessageBubble from "./MessageBubble";
import Badge from "st/components/Badge";

const MessageList = ({
  messages,
  search = "",
  viewerSide = "staff",
  viewerId,
  isMessageLiked,
  getMessageLikeCount,
  onReply,
  onToggleLike,
}: {
  messages: Message[];
  search?: string;
  viewerSide?: AuthorSide;
  viewerId?: string | null;
  isMessageLiked?: (message: Message) => boolean;
  getMessageLikeCount?: (message: Message) => number;
  onReply?: (message: Message) => void;
  onToggleLike?: (messageId: string, message: Message) => void;
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const stickToBottom = useRef(true);
  const filtered = useMemo(
    () => filterMessagesBySearch(messages, search),
    [messages, search],
  );
  const replyPreviewsById = useMemo(
    () =>
      new Map(
        messages.map((message) => [
          message.id,
          {
            id: message.id,
            authorName: message.authorName,
            authorSide: message.authorSide,
            bodyPreview:
              message.body?.trim() ||
              (message.attachments?.length ? "پیوست" : "پیام"),
          },
        ]),
      ),
    [messages],
  );
  const groups = useMemo(() => groupMessagesByDay(filtered), [filtered]);
  const isSearching = search.trim().length > 0;

  const isOwnMessage = (message: Message) => {
    if (viewerId !== undefined) {
      return Boolean(viewerId) && message.authorId === viewerId;
    }
    return (
      String(message.authorSide ?? "").toLowerCase() ===
      String(viewerSide ?? "").toLowerCase()
    );
  };

  const handleScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    stickToBottom.current =
      el.scrollHeight - el.scrollTop - el.clientHeight < 80;
  };

  useLayoutEffect(() => {
    if (isSearching) return;
    const el = scrollRef.current;
    if (el && stickToBottom.current) el.scrollTop = el.scrollHeight;
  }, [filtered, isSearching]);

  if (messages.length === 0) {
    return (
      <div className="flex min-h-0 flex-1 items-center justify-center">
        <p className="body-base text-font-neutral">هنوز پیامی ارسال نشده است</p>
      </div>
    );
  }

  if (isSearching && filtered.length === 0) {
    return (
      <div className="flex min-h-0 flex-1 items-center justify-center">
        <p className="body-base text-font-error">پیامی یافت نشد</p>
      </div>
    );
  }

  return (
    <div
      ref={scrollRef}
      onScroll={handleScroll}
      className="p-16x min-h-0 flex-1 overflow-y-auto bg-transparent "
    >
      <div className="gap-16x flex w-full flex-col">
        {groups.map((g) => (
          <Fragment key={g.dayKey}>
            <div className="flex items-center justify-center">
              <Badge
                variant="outlined"
                color="neutral"
                className="bg-neutral-50!"
              >
                {dayLabel(g.date)}
              </Badge>
            </div>
            {g.messages.map((m) => (
              <MessageBubble
                key={m.id}
                message={m}
                replyTo={
                  m.replyTo ??
                  (m.replyToMessageId
                    ? replyPreviewsById.get(m.replyToMessageId)
                    : undefined)
                }
                isOwn={isOwnMessage(m)}
                search={search}
                viewerSide={viewerSide}
                isLiked={
                  isMessageLiked ? isMessageLiked(m) : Boolean(m.likedByMe)
                }
                likeCount={
                  getMessageLikeCount
                    ? getMessageLikeCount(m)
                    : (m.likeCount ?? 0)
                }
                onReply={onReply}
                onToggleLike={
                  onToggleLike
                    ? (messageId) => onToggleLike(messageId, m)
                    : undefined
                }
              />
            ))}
          </Fragment>
        ))}
      </div>
    </div>
  );
};

export default MessageList;
