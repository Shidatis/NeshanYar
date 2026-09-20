import { useCallback, useState } from "react";

export interface IModalOptions {
  isOpen: boolean;
  setIsOpen: React.Dispatch<React.SetStateAction<boolean>>;
  open: () => void;
  close: () => void;
  toggle: () => void;
}

export const useModal = (): IModalOptions => {
  const [isOpen, setIsOpen] = useState<boolean>(false);

  const open = useCallback((): void => setIsOpen(true), []);
  const close = useCallback((): void => setIsOpen(false), []);
  const toggle = useCallback((): void => setIsOpen((prev) => !prev), []);

  return { isOpen, setIsOpen, open, close, toggle };
};
