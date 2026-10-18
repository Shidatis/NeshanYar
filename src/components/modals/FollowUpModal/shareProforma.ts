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
  phone: string;
};

/** Persian share message of a proforma (the link is added per channel). */
export const buildProformaShareText = (
  customerName: string,
  proforma: FollowUpProforma,
) =>
  `${customerName} عزیز، پیش‌فاکتور شماره ${proforma.code} به مبلغ ${formatNumber(proforma.amountToman)} تومان برای شما ارسال شد. مشاهده پیش‌فاکتور:`;

/** 09xxxxxxxxx (Persian digits allowed) -> 989xxxxxxxxx for wa.me */
const toInternationalPhone = (phone: string) => {
  const digits = phone
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/\D/g, "");
  if (digits.startsWith("98")) return digits;
  return `98${digits.startsWith("0") ? digits.slice(1) : digits}`;
};

const openInNewTab = (url: string) => {
  window.open(url, "_blank", "noopener,noreferrer");
};

const isAbortError = (error: unknown) =>
  error instanceof DOMException && error.name === "AbortError";

/**
 * Shares a proforma link on the chosen channel; resolves `false` when nothing was shared
 * (native share cancelled or copy failed). Call it directly from the click handler:
 * `window.open` and `navigator.share` run before the first `await`, so popups are not blocked.
 */
export const useShareProforma = () => {
  const { showToast } = useToast();

  const shareOrCopy = async (title: string, text: string, url: string) => {
    if ("share" in navigator) {
      try {
        await navigator.share({ title, text, url });
        return true;
      } catch (error) {
        if (isAbortError(error)) return false;
      }
    }
    try {
      await navigator.clipboard.writeText(`${text}\n${url}`);
      showToast({
        content: "لینک پیش‌فاکتور کپی شد، در پیام‌رسان برای مشتری ارسال کنید",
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
    phone,
  }: ShareProformaInput): Promise<boolean> => {
    const url = new URL(proforma.shareUrl, window.location.origin).toString();
    const text = buildProformaShareText(customerName, proforma);

    switch (channel) {
      case "whatsapp":
        openInNewTab(
          `https://wa.me/${toInternationalPhone(phone)}?text=${encodeURIComponent(`${text}\n${url}`)}`,
        );
        return true;
      case "telegram":
        openInNewTab(
          `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`,
        );
        return true;
      case "sms":
        // Sent by the backend later (onSendProforma); nothing to open on the client.
        return true;
      case "bale":
      case "eitaa":
      case "rubika":
        return shareOrCopy(`پیش‌فاکتور #${proforma.code}`, text, url);
    }
  };
};
