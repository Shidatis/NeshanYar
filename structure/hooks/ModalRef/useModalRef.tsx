import { useRef } from "react";
import { ModalRef } from "./types";

export function useModalRef() {
  return useRef<ModalRef>({
    open: () => {},
    close: () => {},
  });
}
