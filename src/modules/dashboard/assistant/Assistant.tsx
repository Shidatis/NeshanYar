"use client";
import { useForm } from "react-hook-form";
import { useQueryClient } from "@tanstack/react-query";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  IconAdd,
  IconAltArrowLeft,
  IconAltArrowRight,
  IconStarsMinimalistic,
} from "icons";
import { useMediaQuery } from "st/hooks/useMediaQuery";
import { ConfirmationModal } from "st/components/Modal";
import { useModalRef } from "st/hooks/ModalRef";
import { useUserStore } from "st/store/user";
import { usePlanAccess } from "../subscription/usePlanAccess";
import { useNotifyPlanLock } from "../subscription/planLockNotice";
import Composer from "./Composer";
import Bubble from "./Bubble";
import {
  type AssistantOptions,
  preferences,
  readReply,
  storageKey,
  chatPageSize,
  type Attachment,
  type Chat,
  type ChatDetailResponse,
  type ChatListItem,
  type ChatListResponse,
  type ChatUpdateResponse,
  type CreateChatBody,
  type Message,
  type UpdateChatBody,
} from "./chat";
import Button from "st/components/Button";
import ComboboxById from "st/components/Form/Combobox/ComboboxById";
import PlanLockCapture from "../subscription/PlanLockCapture";
import ChatSidebar from "./ChatSidebar";
import AssistantQuota, { type AssistantQuotaData } from "./AssistantQuota";
import { sendAssistantMessage } from "./stream";

import { GetApi, SendApi } from "st/constants/api";
import {
  useApiInfiniteQuery,
  useApiMutation,
  useApiQuery,
} from "st/hooks/useApi";
const column = "mx-auto w-full max-w-[800px] p-12x md:px-16x";

export default function Assistant() {
  const user = useUserStore((s) => s.user);
  if (!user?.id) return null;
  const scope = storageKey(user.id, user.activeWorkspace?.id ?? null);
  return <Panel key={scope} scope={scope} name={user.fullName} />;
}

function Panel({ scope, name }: { scope: string; name: string }) {
  const queryClient = useQueryClient();
  const { isReady, canOperate } = usePlanAccess();
  const notify = useNotifyPlanLock();
  const locked = !canOperate("aiModel");
  function allowed() {
    if (locked && isReady) notify?.("aiModel");
    return !locked;
  }
  const [search, setSearch] = useState("");
  const onSearch = useCallback((value: string) => setSearch(value), []);
  const {
    data: listData,
    isLoading: listLoading,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
  } = useApiInfiniteQuery<ChatListResponse>({
    url: GetApi.assistantChats.url,
    queryKey: [...GetApi.assistantChats.key, scope, search],
    params: { limit: chatPageSize, search },
    getNextPageParam: (lastPage, allPages) => {
      const loaded = allPages.reduce(
        (sum, page) => sum + page.data.items.length,
        0,
      );
      return loaded < lastPage.data.total ? allPages.length + 1 : undefined;
    },
  });
  const chats = listData?.pages.flatMap((page) => page.data.items) ?? [];
  const [busy, setBusy] = useState(false);
  const [id, select] = useState("");
  const { data: detailResponse } = useApiQuery<ChatDetailResponse>({
    url: id ? GetApi.assistantChat.url(id) : GetApi.assistantChats.url,
    queryKey: [
      ...(id ? GetApi.assistantChat.key(id) : GetApi.assistantChats.key),
      scope,
    ],
    queryOptions: { enabled: !!id },
  });
  const [live, setLive] = useState<Chat>();
  const chat =
    live && live.id === id
      ? live
      : detailResponse?.data.id === id
        ? detailResponse.data
        : undefined;
  const { data, isLoading, isError } = useApiQuery<{ data: AssistantOptions }>({
    url: GetApi.assistantOptions.url,
    queryKey: [...GetApi.assistantOptions.key, scope],
  });
  const options = data?.data;
  const { data: quotaResponse, refetch: refreshQuota } = useApiQuery<{
    data: AssistantQuotaData;
  }>({
    url: GetApi.assistantQuota.url,
    queryKey: [...GetApi.assistantQuota.key, scope],
  });
  const [selection, setPreferences] = useState<{
    model: string;
    effort?: string;
  }>();
  const current = preferences(
    options,
    selection?.model ?? chat?.model,
    selection?.effort ?? chat?.effort,
  );
  const { model, effort } = current ?? {};
  const selectedModel = options?.models.find((item) => item.id === model);
  const modelItems =
    options?.models.map(({ id, label }) => ({ id, label })) ?? [];
  const effortItems =
    selectedModel?.efforts.map((id) => ({ id, label: options.efforts[id] })) ??
    [];
  const refreshChats = () => {
    void queryClient.invalidateQueries({
      queryKey: GetApi.assistantChats.key,
      exact: false,
    });
    if (id)
      void queryClient.invalidateQueries({
        queryKey: GetApi.assistantChat.key(id),
        exact: false,
      });
  };
  const createChat = useApiMutation<ChatDetailResponse, CreateChatBody>({
    url: SendApi.createAssistantChat,
    method: "POST",
    hasSuccessToast: false,
    invalidateQueries: [GetApi.assistantChats.key],
  });
  const updateChat = useApiMutation<ChatUpdateResponse, UpdateChatBody>({
    url: SendApi.updateAssistantChat(id || "pending"),
    method: "PATCH",
    hasSuccessToast: false,
    invalidateQueries: [GetApi.assistantChats.key],
  });
  const deleteChat = useApiMutation<unknown, undefined>({
    url: SendApi.deleteAssistantChat(id || "pending"),
    method: "DELETE",
    hasSuccessToast: false,
    invalidateQueries: [GetApi.assistantChats.key],
    onSuccess: () => {
      const deleted = deleting.current;
      void queryClient.invalidateQueries({
        queryKey: GetApi.assistantChat.key(deleted),
      });
      if (deleted === id) open();
      remove.current.close();
    },
  });
  function choose(nextModel: string, nextEffort?: string) {
    if (!allowed()) return;
    const next = preferences(options, nextModel, nextEffort);
    if (!next) return;
    setPreferences(next);
    if (chat && id) {
      updateChat.mutate(
        { model: next.model, effort: next.effort },
        SendApi.updateAssistantChat(id),
      );
      setLive({ ...chat, model: next.model, effort: next.effort });
      void queryClient.invalidateQueries({
        queryKey: GetApi.assistantChat.key(id),
      });
    }
  }
  const methods = useForm({ defaultValues: { draft: "" } });
  const setDraft = (draft: string) => methods.setValue("draft", draft);
  const [files, setFiles] = useState<Attachment[]>([]);
  const [editing, setEditing] = useState<number | null>(null);
  const isMobile = useMediaQuery("(max-width: 760px)");
  const sidebarModal = useModalRef();
  const [desktopSidebar, setDesktopSidebar] = useState(true);
  const side = !isMobile && desktopSidebar;
  const sidebarLabel = side ? "بستن فهرست گفتگوها" : "باز کردن فهرست گفتگوها";
  const [error, setError] = useState("");
  const abort = useRef<AbortController | null>(null);
  const remove = useModalRef();
  const deleting = useRef("");
  const list = useRef<HTMLDivElement>(null);
  const stick = useRef(true);
  useEffect(() => {
    return () => {
      abort.current?.abort();
    };
  }, [scope]);
  useEffect(() => {
    if (stick.current && list.current)
      list.current.scrollTop = list.current.scrollHeight;
  }, [chat, busy]);
  function change(c: ChatListItem) {
    if (allowed() && !busy) {
      updateChat.mutate(
        { pinned: c.pinned },
        SendApi.updateAssistantChat(c.id),
      );
      void queryClient.invalidateQueries({
        queryKey: GetApi.assistantChat.key(c.id),
      });
    }
    if (chat?.id === c.id) setLive({ ...chat, pinned: c.pinned });
  }
  function open(c?: ChatListItem) {
    if (busy) return;
    select(c?.id ?? "");
    setLive(undefined);
    setPreferences(c ? { model: c.model, effort: c.effort } : undefined);
    setDraft("");
    setFiles([]);
    setEditing(null);
    setError("");
    stick.current = true;
    if (isMobile) sidebarModal.current?.close();
  }
  async function send(text: string, index = editing, attachments = files) {
    if (
      !current ||
      !allowed() ||
      busy ||
      (!text.trim() && !attachments.length)
    )
      return;
    const messages: Message[] = [
      ...(chat?.messages ?? []).slice(0, index ?? undefined),
      { role: "user", text: text.trim(), files: attachments, model },
    ];
    const controller = new AbortController();
    abort.current = controller;
    setBusy(true);
    setError("");
    stick.current = true;
    let chatId = chat?.id ?? "";
    let latest: Chat = {
      id: chatId,
      title: chat?.title ?? (text.trim() || attachments[0].name).slice(0, 52),
      model,
      effort: effort ?? "",
      pinned: chat?.pinned ?? false,
      updatedAt: new Date().toISOString(),
      messages,
    };
    let accepted = false;
    try {
      if (!chatId) {
        const created = await createChat.mutateAsync({
          url: SendApi.createAssistantChat,
          body: {
            title: latest.title,
            model,
            effort,
          },
        });
        if (!created.data?.id) throw Error("ساخت گفتگو ممکن نیست.");
        chatId = created.data.id;
        latest = { ...created.data, messages };
        await queryClient.invalidateQueries({
          queryKey: GetApi.assistantChats.key,
        });
      }
      select(chatId);
      setDraft("");
      setFiles([]);
      setEditing(null);
      setLive(latest);
      const result = await sendAssistantMessage(
        chatId,
        {
          text: text.trim(),
          files: attachments.map(({ name, url }) => ({ name, url })),
          model,
          effort,
        },
        controller.signal,
      );
      if (!result.ok) {
        setError(
          (await result.text()).slice(0, 180) || "ارسال پیام ممکن نیست.",
        );
        return;
      }
      accepted = true;
      await readReply(
        result,
        (m) => {
          latest = { ...latest, messages: [...messages, m] };
          setLive(latest);
        },
        model,
      );
    } catch (err) {
      if (!controller.signal.aborted)
        setError(
          err instanceof Error && err.message
            ? err.message
            : "پاسخ کامل دریافت نشد. دوباره تلاش کن.",
        );
    } finally {
      if (accepted) {
        void queryClient.invalidateQueries({
          queryKey: GetApi.assistantChats.key,
          exact: false,
        });
        void queryClient.invalidateQueries({
          queryKey: GetApi.assistantChat.key(chatId),
          exact: false,
        });
        if (abort.current === controller) void refreshQuota();
      }
      setBusy(false);
      abort.current = null;
    }
  }

  return (
    <section className="bg-surface-default body-base text-font-default relative flex h-full overflow-hidden">
      <ChatSidebar
        mobileRef={isMobile ? sidebarModal : undefined}
        chats={chats}
        chatId={id}
        busy={busy}
        locked={locked}
        side={side}
        open={open}
        change={change}
        onSearch={onSearch}
        hasNextPage={!!hasNextPage}
        fetchNextPage={fetchNextPage}
        isFetchingNextPage={isFetchingNextPage}
        isLoading={listLoading}
        remove={(chatId) => {
          deleting.current = chatId;
          remove.current.open();
        }}
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="gap-4x p-8x md:gap-8x md:p-12x flex items-center">
          <Button
            color="ghost"
            variant="outlined"
            size="md"
            className="size-9 shrink-0 p-0"
            iconOnly
            icon={side ? <IconAltArrowRight /> : <IconAltArrowLeft />}
            aria-label={sidebarLabel}
            aria-expanded={isMobile ? undefined : side}
            aria-haspopup={isMobile ? "dialog" : undefined}
            aria-controls={isMobile ? undefined : "assistant-sidebar"}
            title={sidebarLabel}
            onPress={() => {
              if (isMobile) sidebarModal.current.open();
              else setDesktopSidebar(!desktopSidebar);
            }}
          />
          <PlanLockCapture
            locked={locked}
            feature="aiModel"
            className="gap-4x md:gap-8x flex min-w-0 flex-1 items-center"
          >
            <ComboboxById
              portal
              hasClear={false}
              placeholder="مدل"
              className="max-w-48 min-w-0 flex-[3] [&_input]:text-left [&_input]:[direction:ltr]"
              items={modelItems}
              isLoading={isLoading}
              isError={isError}
              isDisabled={busy || locked || !current}
              value={model}
              onChange={(value) => {
                if (value) choose(String(value));
              }}
            />
            <ComboboxById
              portal
              hasClear={false}
              placeholder="قدرت استدلال"
              className="max-w-36 min-w-0 flex-[2]"
              items={effortItems}
              isLoading={isLoading}
              isError={isError}
              isDisabled={busy || locked || !current}
              value={effort}
              onChange={(value) => {
                if (value) choose(model, String(value));
              }}
            />
          </PlanLockCapture>
          <Button
            color="ghost"
            variant="outlined"
            size="md"
            className="size-9 shrink-0 p-0"
            iconOnly
            icon={<IconAdd />}
            aria-label="گفتگوی جدید"
            title="گفتگوی جدید"
            isDisabled={busy}
            onPress={() => open()}
          />
        </header>
        <div
          className="min-h-0 flex-1 overflow-y-auto"
          ref={list}
          onScroll={(e) => {
            const el = e.currentTarget;
            stick.current =
              el.scrollHeight - el.scrollTop - el.clientHeight < 100;
          }}
        >
          {!id ? (
            <div className="flex h-full flex-col items-center justify-center gap-4 text-center">
              <IconStarsMinimalistic
                className="text-font-brand"
                width={46}
                height={46}
                color=""
              />
              <h2 className="heading-b4">
                {name?.split(" ")[0]}، امروز چطور می‌تونم کمکت کنم؟
              </h2>
            </div>
          ) : chat ? (
            <div className={column}>
              {chat.messages.map((m, i) => (
                <Bubble
                  key={m.id ?? i}
                  message={m}
                  modelLabel={
                    options?.models.find((item) => item.id === m.model)?.label
                  }
                  locked={locked}
                  disabled={busy || !current}
                  edit={() => {
                    if (allowed()) {
                      setEditing(i);
                      setDraft(m.text);
                      setFiles(m.files);
                    }
                  }}
                  retry={
                    i === chat.messages.length - 1
                      ? () => {
                          const j = m.role === "user" ? i : i - 1;
                          const input = chat.messages[j];
                          void send(input.text, j, input.files);
                        }
                      : undefined
                  }
                />
              ))}
            </div>
          ) : null}
          {busy && (
            <p role="status" className={column + " animate-pulse"}>
              در حال پاسخ…
            </p>
          )}
        </div>
        <div className={column}>
          {error && (
            <p role="alert" className="text-font-error body-base">
              {error}
            </p>
          )}
          {editing !== null && (
            <Button
              variant="outlined"
              color="ghost"
              onPress={() => {
                setEditing(null);
                setFiles([]);
                setDraft("");
              }}
            >
              لغو ویرایش و جایگزینی ادامه گفتگو ×
            </Button>
          )}
          <Composer
            key={id}
            optionsUnavailable={!current}
            {...{ methods, files, setFiles, busy, allowed, locked }}
            error={setError}
            send={send}
            stop={() => abort.current?.abort()}
          />
          {quotaResponse?.data && <AssistantQuota quota={quotaResponse.data} />}
        </div>
      </div>
      <ConfirmationModal
        ref={remove}
        description="این گفتگو و فایل‌های آن حذف شوند؟"
        confirmButtonText="حذف گفتگو"
        isSubmiting={deleteChat.isPending}
        handleSubmit={() => {
          if (allowed() && !busy && deleting.current) {
            deleteChat.mutate(
              undefined,
              SendApi.deleteAssistantChat(deleting.current),
            );
          }
        }}
      />
    </section>
  );
}
