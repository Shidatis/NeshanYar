import type { AuthorSide } from "../types/chat";

export const normalizeAuthorSide = (side: unknown): AuthorSide => {
  const value = typeof side === "string" ? side.toLowerCase().trim() : "";
  if (value === "admin") return "admin";
  if (value === "staff" || value === "support") return "staff";
  if (value === "customer" || value === "user") return "customer";
  return "customer";
};
