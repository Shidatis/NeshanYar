const ACCESS_TOKEN_KEY = "accessToken";
const REFRESH_TOKEN_KEY = "refreshToken";

type StorageLike = Pick<Storage, "getItem" | "setItem" | "removeItem">;

function getBrowserStorage(preferLocal: boolean): StorageLike | null {
  if (typeof window === "undefined") return null;
  return preferLocal ? window.localStorage : window.sessionStorage;
}

function readFromStorages(key: string): string | null {
  if (typeof window === "undefined") return null;
  return (
    window.localStorage.getItem(key) || window.sessionStorage.getItem(key)
  );
}

export function getAccessToken(): string | null {
  return readFromStorages(ACCESS_TOKEN_KEY);
}

export function getRefreshToken(): string | null {
  return readFromStorages(REFRESH_TOKEN_KEY);
}

export function hasRememberedSession(): boolean {
  if (typeof window === "undefined") return false;
  return !!window.localStorage.getItem(REFRESH_TOKEN_KEY);
}

export function setAuthTokens(
  accessToken: string,
  refreshToken: string,
  rememberMe = true,
): void {
  const target = getBrowserStorage(rememberMe);
  const other = getBrowserStorage(!rememberMe);
  if (!target) return;

  other?.removeItem(ACCESS_TOKEN_KEY);
  other?.removeItem(REFRESH_TOKEN_KEY);
  target.setItem(ACCESS_TOKEN_KEY, accessToken);
  target.setItem(REFRESH_TOKEN_KEY, refreshToken);
}

export function clearAuthTokens(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(ACCESS_TOKEN_KEY);
  window.localStorage.removeItem(REFRESH_TOKEN_KEY);
  window.sessionStorage.removeItem(ACCESS_TOKEN_KEY);
  window.sessionStorage.removeItem(REFRESH_TOKEN_KEY);
}
