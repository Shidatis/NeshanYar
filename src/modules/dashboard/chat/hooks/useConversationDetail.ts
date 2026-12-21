import { GetApi } from "st/constants/api";
import { useApiQuery } from "st/hooks/useApi";

export function useConversationDetail(id: string | null) {
  return useApiQuery({
    url: GetApi.conversationDetail.url(id!), // نام‌ها حدسی‌اند
    queryKey: GetApi.conversationDetail.key(id!),
  });
}

// hooks/useConversationFiles.ts
export function useConversationFiles(id: string | null) {
  return useApiQuery({
    url: GetApi.conversationFiles.url(id!),
    queryKey: GetApi.conversationFiles.key(id!),
  });
}
