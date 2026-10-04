"use client";

import { useEffect, type CSSProperties } from "react";
import {
  UNSTABLE_ToastRegion as ToastRegion,
  UNSTABLE_Toast as Toast,
  UNSTABLE_ToastQueue as ToastQueue,
  UNSTABLE_ToastContent as ToastContent,
  ToastProps,
  Button,
  Text,
} from "react-aria-components";
import { cn } from "st/utils/utils";
import { useMessageStore } from "st/store/message";
import { tv } from "tailwind-variants";
import { IconClose, IconCopy } from "icons";
// import { IconCloseCircle, IconCopy } from "icons";

export type ToastVariant = "info" | "success" | "warning" | "error";
export type ToastMode =
  "noAction" | "withClose" | "withCopy" | "withCloseAndCopy";

export interface MyToastContent {
  title: string;
  description?: string;
  variant?: ToastVariant;
  mode?: ToastMode;
}

const toastVariants = tv({
  base: "min-w-[280px] sm:min-w-[400px] gap-2 px-2 py-1 rounded-lg shrink-0 animate-in ease-out fade-in slide-in-from-top-2 duration-300 text-white forced-colors:outline focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 [view-transition-name:var(--toast-vt)]",
  variants: {
    variant: {
      info: " border border-border-info text-font-info bg-surface-infoSubtle",
      success:
        " border border-border-success text-font-success bg-surface-successSubtle",
      warning:
        " border border-border-warning text-font-warning bg-surface-warningSubtle",
      error:
        " border border-border-error text-font-error bg-surface-errorSubtle",
    },
  },
  defaultVariants: {
    variant: "info",
  },
});

const toastActionButtonClass =
  "copy-button flex flex-none hover:bg-white/10 appearance-none w-8 cursor-pointer h-8 rounded-sm bg-transparent border-none p-0 outline-none hover:bg-white/10 pressed:bg-white/15 focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2 items-center justify-center [-webkit-tap-highlight-color:transparent]";

export const queue = new ToastQueue<MyToastContent>({
  wrapUpdate(fn) {
    if (typeof document !== "undefined" && "startViewTransition" in document) {
      document.startViewTransition(fn);
    } else {
      fn();
    }
  },
});

function copyToClipboard(text: string) {
  if (typeof navigator?.clipboard?.writeText === "function") {
    void navigator.clipboard.writeText(text);
  }
}

export function MyToastRegion() {
  return (
    <ToastRegion
      queue={queue}
      className="fixed top-4 right-4 z-200 flex flex-col-reverse gap-2 rounded-lg outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 focus-visible:outline-solid"
    >
      {({ toast }) => {
        const mode = toast.content.mode ?? "withClose";
        const showClose = mode === "withClose" || mode === "withCloseAndCopy";
        const showCopy = mode === "withCopy" || mode === "withCloseAndCopy";
        const copyText = [toast.content.description].filter(Boolean).join("\n");

        return (
          <ToastComponent toast={toast}>
            <div className="flex w-full flex-row-reverse items-center justify-between">
              <div className="flex flex-row items-center gap-2">
                <ToastContent className="flex min-w-0 flex-1 flex-col">
                  {toast.content.description && (
                    <Text slot="description" className="body-md">
                      {toast.content.description}
                    </Text>
                  )}
                </ToastContent>
                {showCopy && (
                  <Button
                    aria-label="Copy"
                    className={toastActionButtonClass}
                    onPress={() => copyToClipboard(copyText)}
                  >
                    <IconCopy color="" />
                  </Button>
                )}
              </div>
              {showClose && (
                <Button
                  slot="close"
                  aria-label="Close"
                  className={toastActionButtonClass}
                >
                  <IconClose color="" />
                </Button>
              )}
            </div>
          </ToastComponent>
        );
      }}
    </ToastRegion>
  );
}

export function ToastComponent(props: ToastProps<MyToastContent>) {
  const variant = props.toast?.content?.variant ?? "info";
  const toastKey = props.toast?.key ?? "toast";
  return (
    <Toast
      {...props}
      style={
        {
          "--toast-vt": `toast-${toastKey}`,
        } as CSSProperties
      }
      className={cn(
        toastVariants({ variant }),
        typeof props.className === "string" ? props.className : undefined,
      )}
    />
  );
}

export function ToastListener() {
  const {
    show,
    message,
    severity,
    showDuration,
    showCopyIcon,
    showCloseIcon,
    clearMessage,
  } = useMessageStore();

  useEffect(() => {
    if (show && message) {
      const variant: ToastVariant =
        severity === "" ? "info" : (severity as ToastVariant);

      let mode: ToastMode;

      if (showCloseIcon && showCopyIcon) mode = "withCloseAndCopy";
      else if (showCloseIcon) mode = "withClose";
      else if (showCopyIcon) mode = "withCopy";
      else mode = "noAction";

      queue.add(
        {
          title: message,
          description: message,
          variant,
          mode,
        },
        showDuration > 0 ? { timeout: showDuration } : undefined,
      );

      clearMessage();
    }
  }, [
    show,
    message,
    severity,
    showDuration,
    showCopyIcon,
    showCloseIcon,
    clearMessage,
  ]);

  return null;
}
