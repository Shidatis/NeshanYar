import { create } from "zustand";

interface MessageState {
  message: string;
  show: boolean;
  severity: "success" | "error" | "warning" | "info" | "";
  showDuration: number;
  showCopyIcon: boolean;
  showCloseIcon: boolean;
  setMessage: (params: {
    message: string;
    severity: "success" | "error" | "warning" | "info" | "";
    showDuration?: number;
    showCopyIcon?: boolean;
    showCloseIcon?: boolean;
  }) => void;
  clearMessage: () => void;
}

const initialState = {
  message: "",
  show: true,
  severity: "" as const,
  showDuration: 0,
  showCopyIcon: false,
  showCloseIcon: false,
};

export const useMessageStore = create<MessageState>((set) => ({
  ...initialState,
  setMessage: ({
    message,
    severity,
    showDuration = 3000,
    showCopyIcon = false,
    showCloseIcon = true,
  }) =>
    set({
      show: true,
      message,
      severity,
      showDuration,
      showCopyIcon,
      showCloseIcon,
    }),
  clearMessage: () => set(initialState),
}));
