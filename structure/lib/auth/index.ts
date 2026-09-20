import { AUTH_CONFIG } from "st/constants/auth";
import { bearerStrategy } from "./bearer-strategy";
import { cookieStrategy } from "./cookie-strategy";
import type { AuthStrategy } from "./strategy";

export type { AuthStrategy } from "./strategy";

export function getAuthStrategy(): AuthStrategy {
  return AUTH_CONFIG.mode === "bearer" ? bearerStrategy : cookieStrategy;
}

export { bearerStrategy, cookieStrategy };
