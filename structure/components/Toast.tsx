"use client";

import { useEffect, type CSSProperties } from "react";
import { flushSync } from "react-dom";
import {
  UNSTABLE_ToastRegion as ToastRegion,
  I18nProvider,
  UNSTABLE_Toast as Toast,
  UNSTABLE_ToastQueue as ToastQueue,
  UNSTABLE_ToastContent as ToastContent,
  ToastProps,
  Button,
  Text,
} from "react-aria-components";
import { cn } from "st/utils/utils";
import { useMessageStore } from "st/store/message";
import {
  IconCheck,
  IconClose,
  IconCopy,
  IconDangerTriangle,
  IconInfoCircle,
} from "icons";

export type ToastVariant = "info" | "success" | "warning" | "error";
export type ToastMode =
  "noAction" | "withClose" | "withCopy" | "withCloseAndCopy";

export interface MyToastContent {
  title: string;
  description?: string;
  variant?: ToastVariant;
  mode?: ToastMode;
  action?: {
    label: string;
    onPress: () => void;
  };
}

/** Light card tinted toward the start edge by type. Enter/exit/reflow animate via the queue's view transition (globals.css). */
const TOAST_BASE =
  "relative flex w-[min(92vw,380px)] items-center overflow-hidden rounded-xl border bg-surface-defaultWhite bg-linear-to-l to-surface-defaultWhite to-60% py-[11px] ps-[11px] pe-[7px] text-font-default shadow-md outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-primary-500 forced-colors:outline [view-transition-class:toast]";

const VARIANT_STYLES: Record<
  ToastVariant,
  { surface: string; badge: string; bar: string; Icon: typeof IconCheck }
> = {
  info: {
    surface:
      "border-info-100 from-info-50 dark:border-info-300/20 dark:from-info-300/12",
    badge: "bg-info-100 text-font-info dark:bg-info-300/15",
    bar: "bg-font-info",
    Icon: IconInfoCircle,
  },
  success: {
    surface:
      "border-success-100 from-success-50 dark:border-success-300/20 dark:from-success-300/12",
    badge: "bg-success-100 text-font-success dark:bg-success-300/15",
    bar: "bg-font-success",
    Icon: IconCheck,
  },
  warning: {
    surface:
      "border-warning-100 from-warning-50 dark:border-warning-300/20 dark:from-warning-300/12",
    badge: "bg-warning-100 text-font-warning dark:bg-warning-300/15",
    bar: "bg-font-warning",
    Icon: IconDangerTriangle,
  },
  error: {
    surface:
      "border-error-100 from-error-50 dark:border-error-300/20 dark:from-error-300/12",
    badge: "bg-error-100 text-font-error dark:bg-error-300/15",
    bar: "bg-font-error",
    Icon: IconDangerTriangle,
  },
};

const toastActionButtonClass =
  "flex size-[30px] shrink-0 cursor-pointer appearance-none items-center justify-center rounded-8r border-none bg-transparent p-0 text-font-neutral outline-none transition-colors hover:bg-black/5 hover:text-font-default pressed:bg-black/10 dark:hover:bg-white/10 dark:pressed:bg-white/15 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-primary-500 [-webkit-tap-highlight-color:transparent]";

const toastCtaButtonClass =
  "body-xs bg-warning-500 hover:bg-warning-600 pressed:bg-warning-700 shrink-0 cursor-pointer appearance-none rounded-8r border-none px-12x py-8x text-white outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-primary-500";

export const queue = new ToastQueue<MyToastContent>({
  // Wrap state updates in a CSS view transition (react-aria's recommended setup)
  wrapUpdate(fn) {
    if (typeof document !== "undefined" && "startViewTransition" in document) {
      const transition = document.startViewTransition(() => {
        flushSync(fn);
      });
      // A newer toast update can skip the animation while the queue update still runs.
      void transition.ready.catch((error: unknown) => {
        if (!(error instanceof DOMException && error.name === "AbortError")) {
          throw error;
        }
      });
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

type ToastCardProps = {
  content: MyToastContent;
  className?: string;
  onClose?: () => void;
};

/** Inline toast chrome (same look as queue toasts), for places like under the header. */
export function ToastCard({ content, className, onClose }: ToastCardProps) {
  const mode = content.mode ?? "withClose";
  const variant = content.variant ?? "info";
  const showClose = mode === "withClose" || mode === "withCloseAndCopy";
  const showCopy = mode === "withCopy" || mode === "withCloseAndCopy";
  const copyText = [content.description].filter(Boolean).join("\n");
  const { surface, badge, Icon } = VARIANT_STYLES[variant];

  return (
    <div role="status" className={cn(TOAST_BASE, surface, className)}>
      <div className="flex w-full items-center gap-[11px]">
        <span
          aria-hidden="true"
          className={cn(
            "rounded-8r flex size-[34px] shrink-0 items-center justify-center",
            badge,
          )}
        >
          <Icon width={17} height={17} />
        </span>
        <div className="flex min-w-0 flex-1 flex-col">
          {content.description ? (
            <p className="heading-5 text-font-default">{content.description}</p>
          ) : null}
        </div>
        {content.action ? (
          <Button
            className={toastCtaButtonClass}
            onPress={() => {
              content.action?.onPress();
              onClose?.();
            }}
          >
            {content.action.label}
          </Button>
        ) : null}
        {showCopy ? (
          <Button
            aria-label="Copy"
            className={toastActionButtonClass}
            onPress={() => copyToClipboard(copyText)}
          >
            <IconCopy width={17} height={17} color="" />
          </Button>
        ) : null}
        {showClose ? (
          <Button
            aria-label="Close"
            className={toastActionButtonClass}
            onPress={onClose}
          >
            <IconClose width={17} height={17} color="" />
          </Button>
        ) : null}
      </div>
    </div>
  );
}

export function MyToastRegion() {
  return (
    // The region portals to <body> and takes its dir from react-aria's locale
    // (browser language by default); pin it so the toast is always RTL.
    <I18nProvider locale="fa-IR">
      <ToastRegion
        queue={queue}
        className="toast-region gap-8x rounded-12r focus-visible:outline-primary-500 fixed top-[calc(1rem+var(--safe-area-inset-top,env(safe-area-inset-top,0px)))] right-4 z-200 flex flex-col-reverse outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid"
      >
        {({ toast }) => {
          const mode = toast.content.mode ?? "withClose";
          const showClose = mode === "withClose" || mode === "withCloseAndCopy";
          const showCopy = mode === "withCopy" || mode === "withCloseAndCopy";
          const copyText = [toast.content.description]
            .filter(Boolean)
            .join("\n");
          const { badge, bar, Icon } =
            VARIANT_STYLES[toast.content.variant ?? "info"];

          return (
            <ToastComponent toast={toast}>
              <div className="flex w-full items-center gap-[11px]">
                <span
                  aria-hidden="true"
                  className={cn(
                    "rounded-8r flex size-[34px]  shrink-0 items-center justify-center",
                    badge,
                  )}
                >
                  <Icon width={17} height={17} />
                </span>
                <ToastContent className="flex min-w-0 flex-1 flex-col">
                  {toast.content.description && (
                    <Text
                      slot="description"
                      className="heading-5 text-font-default"
                    >
                      {toast.content.description}
                    </Text>
                  )}
                </ToastContent>
                {toast.content.action && (
                  <Button
                    className={toastCtaButtonClass}
                    onPress={() => {
                      toast.content.action?.onPress();
                      queue.close(toast.key);
                    }}
                  >
                    {toast.content.action.label}
                  </Button>
                )}
                {showCopy && (
                  <Button
                    aria-label="Copy"
                    className={toastActionButtonClass}
                    onPress={() => copyToClipboard(copyText)}
                  >
                    <IconCopy width={17} height={17} color="" />
                  </Button>
                )}
                {showClose && (
                  <Button
                    slot="close"
                    aria-label="Close"
                    className={toastActionButtonClass}
                  >
                    <IconClose width={17} height={17} color="" />
                  </Button>
                )}
              </div>
              {toast.timeout ? (
                // Time left until auto-dismiss; pauses while the region is hovered
                <span
                  aria-hidden="true"
                  className={cn(
                    "toast-timer absolute inset-x-0 bottom-0 h-0.5 origin-right motion-reduce:hidden",
                    bar,
                  )}
                  style={{ animationDuration: `${toast.timeout}ms` }}
                />
              ) : null}
            </ToastComponent>
          );
        }}
      </ToastRegion>
    </I18nProvider>
  );
}

export function ToastComponent(props: ToastProps<MyToastContent>) {
  const variant = props.toast?.content?.variant ?? "info";
  return (
    <Toast
      {...props}
      style={{ viewTransitionName: props.toast.key } as CSSProperties}
      className={cn(
        TOAST_BASE,
        VARIANT_STYLES[variant].surface,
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
