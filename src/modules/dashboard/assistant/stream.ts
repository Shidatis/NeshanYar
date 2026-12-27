import { API } from "st/lib/api";
import { getAuthStrategy } from "st/lib/auth";
import { SendApi } from "st/constants/api";
import type { SendMessageBody } from "./chat";

export async function sendAssistantMessage(
  id: string,
  body: SendMessageBody,
  signal: AbortSignal,
  skipRefresh = false,
): Promise<Response> {
  const strategy = getAuthStrategy();
  const auth = strategy.getRequestAuth();
  const url = SendApi.sendAssistantMessage(id);
  const response = await fetch(`${API}${url}`, {
    method: "POST",
    credentials: auth.credentials,
    headers: {
      "Content-Type": "application/json",
      ...auth.headers,
    },
    body: JSON.stringify(body),
    signal,
  });
  if (response.status === 401) {
    const action = await strategy.handleUnauthorized({
      url,
      skipRefresh,
    });
    if (action === "retry")
      return sendAssistantMessage(id, body, signal, true);
  }
  return response;
}
