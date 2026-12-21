import { useToast } from "st/hooks/useToast";
import { formatNumber } from "st/utils/parser";
import type {
  FollowUpProforma,
  ProformaSendChannel,
} from "./followUpModal.types";

type ShareProformaInput = {
  channel: ProformaSendChannel;
  proforma: FollowUpProforma;
  customerName: string;
};

/** Persian share message of a proforma (the link is added per channel). */
export const buildProformaShareText = (
  customerName: string,
  proforma: FollowUpProforma,
) =>
  `${customerName} عزیز، پیش‌فاکتور شماره ${proforma.code} به مبلغ ${formatNumber(proforma.amountToman)} تومان برای شما ارسال شد. مشاهده پیش‌فاکتور:`;

const isAbortError = (error: unknown) =>
  error instanceof DOMException && error.name === "AbortError";

const isMobileDevice = () =>
  /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) ||
  (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

const copyText = async (value: string) => {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(value);
      return;
    } catch {
      // Fall back for browsers that expose Clipboard API but deny access.
    }
  }

  const textarea = document.createElement("textarea");
  textarea.value = value;
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();
  const copied = document.execCommand("copy");
  textarea.remove();
  if (!copied) throw new Error("Copy failed");
};

/**
 * Opens the native share sheet on mobile and copies the message and link on desktop.
 * Resolves `false` when the share was cancelled or copying failed.
 */
export const useShareProforma = () => {
  const { showToast } = useToast();

  const shareOrCopy = async (title: string, text: string, url: string) => {
    if (isMobileDevice() && "share" in navigator) {
      try {
        await navigator.share({ title, text, url });
        return true;
      } catch (error) {
        if (isAbortError(error)) return false;
      }
    }
    try {
      await copyText(`${text}\n${url}`);
      showToast({
        content:
          "لینک پیش‌فاکتور کپی شد؛ آن را در شبکه اجتماعی دلخواه برای مشتری ارسال کنید",
        type: "success",
      });
      return true;
    } catch {
      showToast({ content: "کپی لینک پیش‌فاکتور انجام نشد", type: "error" });
      return false;
    }
  };

  return async ({
    channel,
    proforma,
    customerName,
  }: ShareProformaInput): Promise<boolean> => {
    const url = new URL(proforma.shareUrl, window.location.origin).toString();
    const text = buildProformaShareText(customerName, proforma);

    switch (channel) {
      case "sms":
        return true;
      case "social":
        return shareOrCopy(`پیش‌فاکتور #${proforma.code}`, text, url);
    }
  };
};
