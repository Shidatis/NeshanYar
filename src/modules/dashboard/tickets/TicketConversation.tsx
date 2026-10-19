"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import Button from "st/components/Button";
import RField from "st/components/Form/RField";
import RForm from "st/components/Form/RForm";
import TextAreaInput from "st/components/Form/TextAreaInput";
import { validators } from "st/constants/validators";
import { useUserStore } from "st/store/user";
import { cn } from "st/utils/utils";
import { getMockTicketThread } from "./tickets.mock";
import type { TicketMessage } from "./ticket.types";

type ReplyValues = { reply: string };

const DEFAULT_VALUES: ReplyValues = { reply: "" };

const MessageRow = ({ message }: { message: TicketMessage }) => {
  const isSupport = message.side === "support";
  return (
    <li
      className={cn(
        "border-border-subtle p-16x md:p-24x gap-12x flex flex-col border-t",
        isSupport ? "bg-surface-brandSubtle" : "bg-surface-default",
      )}
    >
      <div className="gap-8x flex items-center">
        <span
          aria-hidden
          className={cn(
            "body-base flex size-8 shrink-0 items-center justify-center rounded-full",
            isSupport
              ? "bg-surface-brandMuted text-font-brand"
              : "bg-surface-muted text-font-neutral",
          )}
        >
          {message.authorName.charAt(0)}
        </span>
        <span className="body-base text-font-default font-bold">
          {message.authorRole
            ? `${message.authorName} ( ${message.authorRole} )`
            : message.authorName}
        </span>
      </div>
      <p className="body-base text-font-default whitespace-pre-line">
        {message.text}
      </p>
    </li>
  );
};

type Props = { ticketId: string; canReply: boolean };

/** گفت‌وگوی تیکت؛ تا اتصال API پاسخ‌ها فقط در همین صفحه اضافه می‌شوند. */
const TicketConversation = ({ ticketId, canReply }: Props) => {
  const userName = useUserStore((s) => s.user?.fullName) || "شما";
  const [messages, setMessages] = useState(() => getMockTicketThread(ticketId));
  const methods = useForm<ReplyValues>({ defaultValues: DEFAULT_VALUES });

  const handleSubmit = ({ reply }: ReplyValues) => {
    setMessages((prev) => [
      ...prev,
      {
        id: `${ticketId}-reply-${String(Date.now())}`,
        authorName: userName,
        side: "customer",
        text: reply.trim(),
      },
    ]);
    methods.reset(DEFAULT_VALUES);
  };

  return (
    <section className="border-border-subtle rounded-12r flex min-w-0 flex-col overflow-hidden border">
      <div className="p-16x md:p-24x gap-8x flex flex-col">
        <h6 className="heading-b6 text-font-default">گفت‌وگوی تیکت</h6>
        <p className="body-base text-font-neutral">
          تمام پیام‌های مشتری و پاسخ‌های تیم
        </p>
      </div>

      <ul>
        {messages.map((message) => (
          <MessageRow key={message.id} message={message} />
        ))}
      </ul>

      {canReply && (
        <RForm
          methods={methods}
          onSubmit={handleSubmit}
          className="border-border-subtle p-16x md:p-24x gap-16x flex flex-col border-t"
        >
          <RField
            name="reply"
            label="پاسخ جدید"
            Component={TextAreaInput}
            rows={5}
            placeholder="پاسخ مربوط به این تیکت را اینجا وارد کنید"
            validate={validators.required}
          />
          <Button type="submit" className="w-full md:w-auto md:self-start">
            ارسال پاسخ
          </Button>
        </RForm>
      )}
    </section>
  );
};

export default TicketConversation;
