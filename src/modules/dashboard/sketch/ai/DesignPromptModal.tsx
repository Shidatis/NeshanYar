"use client";

import { useEffect, useRef, useState } from "react";
import ModalFooter from "@/components/modals/ModalFooter";
import ModalHeader from "@/components/modals/ModalHeader";
import ComboboxById from "st/components/Form/Combobox/ComboboxById";
import TextAreaInput from "st/components/Form/TextAreaInput";
import Button from "st/components/Button";
import { ResponsiveModal } from "st/components/Modal";
import { useToast } from "st/hooks/useToast";
import { useModalController, type ModalRefType } from "st/hooks/ModalRef";
import type { SketchSession } from "../application/editor/SketchSession";
import { buildDesignPrompt } from "./buildDesignPrompt";
import { designBrief, readDesignSvg, type ReferenceMode } from "./design";
import VoiceInput from "./VoiceInput";

export default function DesignPromptModal({
  ref,
  session,
}: {
  ref: ModalRefType;
  session: SketchSession;
}) {
  const { showToast } = useToast();
  const [request, setRequest] = useState("");
  const [feedback, setFeedback] = useState("");
  const [mode, setMode] = useState<ReferenceMode>("none");
  const [rawResponse, setRawResponse] = useState("");
  const [pending, setPending] = useState(false);
  const active = useRef<AbortController | null>(null);
  const { isOpen, setIsOpen } = useModalController({
    ref,
    onOpen: () => {
      setFeedback("");
      setMode("none");
    },
  });
  useEffect(() => () => active.current?.abort(), [isOpen, session]);
  const prompt = buildDesignPrompt(request);

  const local = process.env.NODE_ENV === "development";
  async function copyPrompt() {
    try {
      await navigator.clipboard.writeText(prompt);
      setFeedback("پرامپت کپی شد.");
    } catch {
      setFeedback("متن را انتخاب و کپی کنید.");
    }
  }
  async function submit() {
    if (!prompt || active.current) return;
    if (!local) return copyPrompt();
    const controller = new AbortController();
    active.current = controller;
    setPending(true);
    setFeedback("");
    try {
      const body = await designBrief(session, request, mode);
      if (body.length > 60000)
        throw new Error("حجم طرح زیاد است. بخش کوچک‌تری را انتخاب کنید.");
      const response = await fetch("/api/sketch/design", {
        method: "POST",
        body,
        signal: controller.signal,
        headers: { "Content-Type": "text/plain;charset=UTF-8" },
      });
      const text = await response.text();
      if (!response.ok)
        throw new Error(
          response.status === 403
            ? "تولید طرح فقط روی localhost در محیط توسعه فعال است."
            : (response.headers.get("content-type")?.startsWith("text/plain") &&
                text.length < 200 &&
                text) ||
                "تولید طرح ناموفق بود.",
        );
      controller.signal.throwIfAborted();
      setRawResponse(text);
      const svg = readDesignSvg(text);
      const { importSvgTextIntoSession } =
        await import("../commands/import-svg/importSvgIntoSession");
      controller.signal.throwIfAborted();
      await importSvgTextIntoSession(
        session,
        svg,
        "طرح دستیار.svg",
        "append",
        controller.signal,
      );
      setIsOpen(false);
    } catch (error) {
      if (controller.signal.aborted) return;
      const message =
        error instanceof Error ? error.message : "عملیات ناموفق بود.";
      setFeedback(message);
      showToast({
        type: "error",
        content: message,
        hasClose: true,
        hasCopy: true,
      });
    } finally {
      active.current = null;
      setPending(false);
    }
  }

  return (
    <ResponsiveModal
      isOpen={isOpen}
      onOpenChange={setIsOpen}
      modalName="sketch-design-prompt"
      desktopModalClassName="w-[600px] max-w-[92vw]"
    >
      <form
        className="gap-16x flex flex-col"
        onSubmit={(event) => {
          event.preventDefault();
          void submit();
        }}
      >
        <ModalHeader
          title="دستیار طراحی"
          description={
            !local
              ? "پرامپت را پیش‌نمایش و کپی کنید. درخواستی به OpenAI ارسال نمی‌شود."
              : "درخواست و مرجع انتخابی به OpenAI ارسال می‌شود. طرح مستقیم به صفحه اضافه می‌شود و با یک بازگشت قابل حذف است."
          }
          onOpenChange={setIsOpen}
        />
        <fieldset disabled={pending} className="gap-12x flex min-w-0 flex-col">
          <TextAreaInput
            label="درخواست طراحی"
            placeholder="مثلاً برای هایپر آرین یک تابلوی ۳ در ۱٫۲ متر با نوشته طلایی طراحی کن."
            rows={3}
            value={request}
            onChange={(value) => {
              setRequest(value ?? "");
              setFeedback("");
            }}
          />
          {isOpen && !pending && (
            <VoiceInput
              onText={(text) => {
                setRequest(
                  (previous) =>
                    previous +
                    (previous && !/\s$/.test(previous) ? " " : "") +
                    text,
                );
                setFeedback("");
              }}
            />
          )}
          {local && (
            <ComboboxById
              portal
              label="مرجع طراحی"
              value={mode}
              isDisabled={pending}
              items={[
                { id: "none", label: "بدون ارسال طرح" },
                { id: "selection", label: "ارسال اجزای انتخاب‌شده" },
                { id: "all", label: "ارسال تمام اجزای قابل‌مشاهده" },
              ]}
              onChange={(id) => {
                setMode(id === "selection" || id === "all" ? id : "none");
                setFeedback("");
              }}
            />
          )}
          {prompt && (
            <details open={!local} className="body-base">
              <summary className="cursor-pointer">پرامپت متنی</summary>
              <textarea
                readOnly
                value={prompt}
                className="bg-surface-subtle rounded-8r p-12x h-[16dvh] w-full"
              />
              {local && (
                <Button type="button" variant="outlined" onPress={copyPrompt}>
                  کپی پرامپت
                </Button>
              )}
            </details>
          )}
        </fieldset>
        {local && rawResponse && (
          <details className="body-base">
            <summary className="cursor-pointer">
              متن آخرین پاسخ مدل پیش از اعتبارسنجی
            </summary>
            <textarea
              aria-label="متن پاسخ مدل"
              dir="ltr"
              readOnly
              spellCheck={false}
              value={rawResponse}
              className="bg-surface-subtle rounded-8r p-12x h-[20dvh] w-full font-mono text-sm"
            />
          </details>
        )}
        <p role="status" className="body-base">
          {pending ? "در حال طراحی…" : feedback}
        </p>
        {prompt && (
          <ModalFooter
            onOpenChange={setIsOpen}
            isPending={pending}
            cancelButtonText="بستن"
            submitButtonText={!local ? "کپی پرامپت" : "تولید طرح"}
          />
        )}
      </form>
    </ResponsiveModal>
  );
}
