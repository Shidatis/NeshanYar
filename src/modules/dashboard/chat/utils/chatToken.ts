/** Like APIs use the last 5 characters of the conversation inviteLink. */
export const extractChatTokenFromUrl = (
  inviteLink?: string | null,
): string | undefined => {
  if (!inviteLink) return undefined;
  const trimmed = inviteLink.trim().replace(/\/+$/, "");
  if (trimmed.length < 5) return undefined;
  return trimmed.slice(-5);
};
