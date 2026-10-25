import { GetApi, SendApi } from "st/constants/api";
import { useApiMutation } from "st/hooks/useApi";
import type { Ticket } from "./ticket.types";

// ------------------- POST Close Ticket -------------------
export const useCloseTicket = (
  ticketId: string,
  options?: {
    onSuccess?: (data: { data: Ticket }) => void;
  },
) => {
  return useApiMutation<{ data: Ticket }, undefined>({
    url: SendApi.closeTicket(ticketId),
    method: "POST",
    successMessage: "تیکت با موفقیت بسته شد",
    invalidateQueries: [GetApi.tickets.key],
    onSuccess: options?.onSuccess,
  });
};
