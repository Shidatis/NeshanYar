import { useSyncExternalStore } from "react";
import type { ILoginType } from "./types";

export const LOGIN_TYPE_KEY = "neshanyar:login-type";
export const DEFAULT_LOGIN_TYPE: ILoginType = "otp";

const LOGIN_TYPES: readonly string[] = [
  "otp",
  "password",
] satisfies ILoginType[];
const isLoginType = (value: unknown): value is ILoginType =>
  typeof value === "string" && LOGIN_TYPES.includes(value);

const listeners = new Set<() => void>();

let current: ILoginType | null = null;

const readLoginType = (): ILoginType => {
  if (current) return current;
  try {
    const saved = window.localStorage.getItem(LOGIN_TYPE_KEY);
    return isLoginType(saved) ? saved : DEFAULT_LOGIN_TYPE;
  } catch {
    return DEFAULT_LOGIN_TYPE;
  }
};

export const saveLoginType = (type: ILoginType) => {
  current = type;
  try {
    window.localStorage.setItem(LOGIN_TYPE_KEY, type);
  } catch {

  }
  listeners.forEach((listener) => listener());
};

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key !== LOGIN_TYPE_KEY) return;
    current = null;
    listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
};

export const useLoginType = () =>
  useSyncExternalStore(subscribe, readLoginType, () => DEFAULT_LOGIN_TYPE);
