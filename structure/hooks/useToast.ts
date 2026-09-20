import { useMessageStore } from "st/store/message";

interface ToastOptions {
  content: string;
  type?: "success" | "error" | "warning" | "info" | "";
  duration?: number;
  hasCopy?: boolean;
  hasClose?: boolean;
}

export const useToast = () => {
  const toast = useMessageStore();
  const { setMessage, clearMessage } = useMessageStore();

  const showToast = (options: ToastOptions) => {
    setMessage({
      message: options.content,
      severity: options.type ?? "info",
      showDuration: options.duration ?? 3000,
      showCopyIcon: options.hasCopy ?? false,
      showCloseIcon: options.hasClose,
    });
  };

  const hideToast = () => {
    clearMessage();
  };

  return {
    toast,
    showToast,
    hideToast,
  };
};
