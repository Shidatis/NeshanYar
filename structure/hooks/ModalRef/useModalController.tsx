import {
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
  type SetStateAction,
} from "react";
import { useModalControllerType } from "./types";

const EXITING_SELECTOR =
  ".modal-panel[data-exiting], .sheet[data-exiting], .sheet-down[data-exiting], .sheet-left[data-exiting]";

const EXIT_ANIMATIONS = new Set([
  "modal-panel-out",
  "sheet-slide-right-out",
  "sheet-slide-down-out",
  "sheet-slide-left-out",
]);

/** Last-resort if animationend never arrives. Longer than sheet exit (260ms). */
const EXIT_FALLBACK_MS = 400;

export function useModalController<T>({
  ref,
  onOpen,
  onClose,
}: useModalControllerType) {
  const [isOpen, setOpen] = useState(false);
  const [payload, setPayload] = useState<T | undefined>();
  const exitArmed = useRef(false);
  const onCloseRef = useRef(onClose);
  const onOpenRef = useRef(onOpen);

  useLayoutEffect(() => {
    onCloseRef.current = onClose;
    onOpenRef.current = onOpen;
  });

  const open = (data?: T) => {
    exitArmed.current = false;
    onOpenRef.current?.(data);
    setPayload(data);
    setOpen(true);
  };

  const close = () => {
    exitArmed.current = true;
    setOpen(false);
  };

  const setIsOpen = (value: SetStateAction<boolean>) => {
    const next = typeof value === "function" ? value(isOpen) : value;
    exitArmed.current = !next;
    setOpen(next);
  };

  useEffect(() => {
    if (isOpen || !exitArmed.current) return;

    let finished = false;
    const finish = () => {
      if (finished || !exitArmed.current) return;
      finished = true;
      exitArmed.current = false;
      onCloseRef.current?.();
      setPayload(undefined);
    };

    const onAnimationEnd = (event: AnimationEvent) => {
      if (!EXIT_ANIMATIONS.has(event.animationName)) return;
      const target = event.target;
      if (!(target instanceof Element) || !target.matches(EXITING_SELECTOR)) {
        return;
      }
      const stillExiting = [...document.querySelectorAll(EXITING_SELECTOR)].some(
        (node) => node !== target,
      );
      if (stillExiting) return;
      finish();
    };

    document.addEventListener("animationend", onAnimationEnd);
    const timer = window.setTimeout(finish, EXIT_FALLBACK_MS);

    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("animationend", onAnimationEnd);
    };
  }, [isOpen]);

  useImperativeHandle(ref, () => ({
    open,
    close,
    payload,
  }));

  return {
    isOpen,
    open,
    close,
    payload,
    setIsOpen,
  };
}
