"use client";

import { useForm } from "react-hook-form";
import Button from "st/components/Button";
import RField from "st/components/Form/RField";
import RForm from "st/components/Form/RForm";
import TextAreaInput from "st/components/Form/TextAreaInput";
import { GetApi, SendApi } from "st/constants/api";
import { validators } from "st/constants/validators";
import { useApiMutation } from "st/hooks/useApi";
import { toJalali } from "st/utils/utils";
import { cn } from "st/utils/utils";
import type { TicketMessage } from "./ticket.types";

type ReplyValues = { reply: string };

const DEFAULT_VALUES: ReplyValues = { reply: "" };

const MessageRow = ({ message }: { message: TicketMessage }) => {
  const isSupport = message.author.side === "support";
  const displayName = message.author.fullName || (isSupport ? "پشتیبانی" : "شما");
  const displayRole = message.author.roleLabel;
  const date = message.createdAt ? toJalali(message.createdAt) : "";

  return (
    <li
      className={cn(
        "border-border-subtle p-16x md:p-24x gap-12x flex flex-col border-t",
        isSupport ? "bg-surface-brandSubtle" : "bg-surface-default",
      )}
    >
      <div className="gap-8x flex items-center justify-between">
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
            {displayName.charAt(0)}
          </span>
          <span className="body-base text-font-default font-bold">
            {displayRole ? `${displayName} ( ${displayRole} )` : displayName}
          </span>
        </div>
        {date && (
          <span className="body-xs text-font-neutral">{date}</span>
        )}
      </div>
      <p className="body-base text-font-default whitespace-pre-line">
        {message.body}
      </p>
      {message.attachments && message.attachments.length > 0 && (
        <div className="gap-8x flex flex-col">
          <span className="body-sm text-font-neutral">پیوست‌ها:</span>
          {message.attachments.map((attachment) => (
            <a
              key={attachment.id}
              href={attachment.url}
              target="_blank"
              rel="noopener noreferrer"
              className="body-sm text-font-brand hover:underline"
            >
              📎 {attachment.originalName}
            </a>
          ))}
        </div>
      )}
    </li>
  );
};

type Props = {
  ticketId: string;
  canReply: boolean;
  messages: TicketMessage[];
};

/** گفت‌وگوی تیکت - پیام‌ها از طریق ticket detail دریافت می‌شوند */
const TicketConversation = ({ ticketId, canReply, messages }: Props) => {
  const methods = useForm<ReplyValues>({ defaultValues: DEFAULT_VALUES });

  const { mutate: sendMessage, isPending } = useApiMutation<
    { data: TicketMessage },
    { body: string }
  >({
    url: SendApi.sendTicketMessage(ticketId),
    method: "POST",
    successMessage: "پیام با موفقیت ارسال شد",
    invalidateQueries: [
      GetApi.ticketDetail.key(ticketId),
      GetApi.tickets.key,
    ],
    onSuccess: () => {
      methods.reset(DEFAULT_VALUES);
    },
  });

  const handleSubmit = ({ reply }: ReplyValues) => {
    sendMessage({ body: reply.trim() });
  };

  return (
    <section className="border-border-subtle rounded-12r flex min-w-0 flex-col overflow-hidden border">
      <div className="p-16x md:p-24x gap-8x flex flex-col">
        <h6 className="heading-b6 text-font-default">گفت‌وگوی تیکت</h6>
        <p className="body-base text-font-neutral">
          تمام پیام‌های مشتری و پاسخ‌های تیم
        </p>
      </div>

      {messages.length === 0 ? (
        <div className="p-16x border-border-subtle border-t">
          <p className="body-base text-font-neutral">هنوز پیامی ثبت نشده است.</p>
        </div>
      ) : (
        <ul>
          {messages.map((message) => (
            <MessageRow key={message.id} message={message} />
          ))}
        </ul>
      )}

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
          <Button
            type="submit"
            className="w-full md:w-auto md:self-start"
            isDisabled={isPending}
          >
            {isPending ? "در حال ارسال..." : "ارسال پاسخ"}
          </Button>
        </RForm>
      )}
    </section>
  );
};

export default TicketConversation;
