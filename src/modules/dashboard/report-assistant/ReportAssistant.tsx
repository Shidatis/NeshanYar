"use client";

import { IconPlain, IconStarsMinimalistic } from "icons";
import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import Button from "st/components/Button";
import TextInput from "st/components/Form/TextInput";
import { cn } from "st/utils/utils";

type ChatRole = "user" | "assistant";

type ChatMessage = {
  id: string;
  role: ChatRole;
  body: string;
};

const COMING_SOON_REPLY =
  "به زودی این امکان فعال میشه ✨\n\nدستیار هوش مصنوعی گزارش هنوز به سامانه وصل نشده است. بعد از فعال‌سازی می‌توانید همین‌جا درباره فروش، مشتریان و عملکرد کسب‌وکار سؤال بپرسید و پاسخ تحلیلی بگیرید.";
const REPLY_DELAY_MS = 700;
const WELCOME_MESSAGE: ChatMessage = {
  id: "welcome",
  role: "assistant",
  body: "سلام! من دستیار گزارش تابلویار هستم. هر سؤالی درباره گزارش‌ها داری بپرس.",
};

const isImeConfirmEnter = (event: KeyboardEvent<HTMLElement>) =>
  event.nativeEvent.isComposing || event.keyCode === 229;

const ReportAssistant = () => {
  const inputId = useId();
  const hintId = useId();
  const listRef = useRef<HTMLDivElement>(null);
  const stickToBottom = useRef(true);
  const replyTimer = useRef<number | null>(null);
  const [draft, setDraft] = useState("");
  const [isReplying, setIsReplying] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME_MESSAGE]);

  const canSubmit = Boolean(draft.trim()) && !isReplying;

  useEffect(
    () => () => {
      if (replyTimer.current != null) window.clearTimeout(replyTimer.current);
    },
    [],
  );

  useLayoutEffect(() => {
    const el = listRef.current;
    if (el && stickToBottom.current) el.scrollTop = el.scrollHeight;
  }, [messages, isReplying]);

  const handleScroll = () => {
    const el = listRef.current;
    if (!el) return;
    stickToBottom.current =
      el.scrollHeight - el.scrollTop - el.clientHeight < 80;
  };

  const send = () => {
    const body = draft.trim();
    if (!body || isReplying) return;

    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      body,
    };
    setDraft("");
    setMessages((current) => [...current, userMessage]);
    setIsReplying(true);
    stickToBottom.current = true;

    replyTimer.current = window.setTimeout(() => {
      setMessages((current) => [
        ...current,
        {
          id: `assistant-${Date.now()}`,
          role: "assistant",
          body: COMING_SOON_REPLY,
        },
      ]);
      setAnnouncement(COMING_SOON_REPLY);
      setIsReplying(false);
      replyTimer.current = null;
    }, REPLY_DELAY_MS);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    send();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key !== "Enter" || event.shiftKey) return;
    event.preventDefault();
    if (isImeConfirmEnter(event)) return;
    send();
  };

  return (
    <div className="bg-surface-default flex h-full min-h-0 flex-col">
      <header className="border-border-subtle bg-surface-defaultWhite p-16x gap-8x flex shrink-0 items-center border-b">
        <span className="bg-surface-brandMuted text-font-brand flex size-10 shrink-0 items-center justify-center rounded-full">
          <IconStarsMinimalistic width={20} height={20} color="" />
        </span>
        <div className="gap-4x flex min-w-0 flex-col">
          <h1 className="heading-b6 text-font-default">
            دستیار هوش مصنوعی گزارش
          </h1>
          <p className="body-base text-font-neutral">
            سؤال‌هایت را درباره گزارش‌ها بپرس.
          </p>
        </div>
      </header>

      <div
        ref={listRef}
        onScroll={handleScroll}
        className="p-16x min-h-0 flex-1 overflow-y-auto"
      >
        <ol className="gap-16x flex w-full flex-col">
          {messages.map((message) => {
            const isOwn = message.role === "user";
            return (
              <li
                key={message.id}
                className={cn(
                  "flex w-fit max-w-[85%] flex-col md:max-w-[70%]",
                  isOwn ? "self-start" : "self-end",
                )}
              >
                <p className="body-xs text-font-neutral mb-4x">
                  {isOwn ? "شما" : "دستیار گزارش"}
                </p>
                <div
                  className={cn(
                    "p-16x rounded-16r border",
                    isOwn
                      ? "bg-surface-defaultWhite border-border-default"
                      : "bg-surface-brandSubtle border-border-brandSubtle",
                  )}
                >
                  <p className="body-base text-font-default wrap-break-word whitespace-pre-wrap">
                    {message.body}
                  </p>
                </div>
              </li>
            );
          })}
          {isReplying ? (
            <li className="flex w-fit max-w-[85%] flex-col self-end md:max-w-[70%]">
              <p className="body-xs text-font-neutral mb-4x">دستیار گزارش</p>
              <div className="bg-surface-brandSubtle border-border-brandSubtle p-16x rounded-16r border">
                <p className="sr-only">دستیار در حال پاسخ است</p>
                <span
                  aria-hidden
                  className="gap-4x flex items-center"
                >
                  <span className="bg-font-brand size-2 animate-pulse rounded-full" />
                  <span className="bg-font-brand size-2 animate-pulse rounded-full [animation-delay:150ms]" />
                  <span className="bg-font-brand size-2 animate-pulse rounded-full [animation-delay:300ms]" />
                </span>
              </div>
            </li>
          ) : null}
        </ol>
      </div>

      <p className="sr-only" role="status" aria-live="polite">
        {announcement}
      </p>

      <form
        onSubmit={handleSubmit}
        className="border-border-default bg-surface-defaultWhite p-16x gap-8x flex shrink-0 flex-col border-t"
      >
        <label htmlFor={inputId} className="sr-only">
          پیام به دستیار گزارش
        </label>
        <TextInput
          id={inputId}
          value={draft}
          onChange={(value) => setDraft(value ?? "")}
          onKeyDown={handleKeyDown}
          rows={1}
          placeholder="سؤال خود را درباره گزارش‌ها بنویسید"
          className="w-full"
          groupClassName="items-end"
          aria-describedby={hintId}
          isDisabled={isReplying}
          Left={
            <Button
              iconOnly
              color="primary"
              size="sm"
              type="submit"
              aria-label="ارسال پیام"
              isDisabled={!canSubmit}
              icon={<IconPlain width={20} height={20} />}
            />
          }
        />
        <p id={hintId} className="body-xs text-font-neutral">
          برای خط جدید Shift + Enter · برای ارسال Enter
        </p>
      </form>
    </div>
  );
};

export default ReportAssistant;
