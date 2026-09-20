import { useImperativeHandle, useState } from "react";
import { useModalControllerType } from "./types";

export function useModalController<T>({
  ref,
  onOpen,
  onClose,
}: useModalControllerType) {
  const [isOpen, setIsOpen] = useState(false);

  const [payload, setPayload] = useState<T | undefined>();

  const open = (data?: T) => {
    onOpen?.(data);
    setPayload(data);
    setIsOpen(true);
  };

  const close = () => {
    onClose?.();
    setIsOpen(false);
    setPayload(undefined);
  };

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
