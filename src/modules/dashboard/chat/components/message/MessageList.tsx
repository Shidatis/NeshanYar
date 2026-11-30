"use client";
import { Fragment, useLayoutEffect, useMemo, useRef } from "react";
import type { Message } from "../../types/chat";
import { dayLabel, groupMessagesByDay } from "../../utils/MessageDays";
import { filterMessagesBySearch } from "../../utils/messageSearch";
import MessageBubble from "./MessageBubble";
import Badge from "st/components/Badge";
import { usePathname } from "next/navigation";

const MessageList = ({
  messages,
  search = "",
}: {
  messages: Message[];
  search?: string;
}) => {
  const location = usePathname().includes("dashboard");

  const scrollRef = useRef<HTMLDivElement>(null);
  const stickToBottom = useRef(true);
  const filtered = useMemo(
    () => filterMessagesBySearch(messages, search),
    [messages, search],
  );
  const groups = useMemo(() => groupMessagesByDay(filtered), [filtered]);
  const isSearching = search.trim().length > 0;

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
      <div className="gap-16x flex flex-col">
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
                isOwn={
                  location
                    ? m.authorSide === "staff"
                    : m.authorSide === "customer"
                }
                search={search}
              />
            ))}
          </Fragment>
        ))}
      </div>
    </div>
  );
};

export default MessageList;
