import type { FollowUpPayload, FollowUpScreen } from "./followUpModal.types";

export const FOLLOW_UP_RETURN_PARAM = "followUpReturn";

const STORAGE_KEY = "follow-up-modal-return";

export type FollowUpReturnState = {
  href: string;
  history: FollowUpScreen[];
  payload: FollowUpPayload;
  proformaId?: string;
};

export const saveFollowUpReturn = (state: FollowUpReturnState) => {
  sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
};

export const readFollowUpReturn = (): FollowUpReturnState | null => {
  const raw = sessionStorage.getItem(STORAGE_KEY);
  if (!raw) return null;
  try {
    const state = JSON.parse(raw) as FollowUpReturnState;
    if (!state.href || !state.payload || !state.history?.length) return null;
    return state;
  } catch {
    return null;
  }
};

export const clearFollowUpReturn = () => {
  sessionStorage.removeItem(STORAGE_KEY);
};

/** Adds the return flag to a stored page href. */
export const hrefWithFollowUpReturn = (href: string) => {
  const url = new URL(href, window.location.origin);
  url.searchParams.set(FOLLOW_UP_RETURN_PARAM, "1");
  return `${url.pathname}${url.search}`;
};

/** Survives React strict-mode remounting after sessionStorage is cleared. */
let pendingResume: FollowUpReturnState | null = null;

/** Reads a return saved for this page and strips the flag from the URL. */
export const claimFollowUpReturn = (
  pathname: string,
): FollowUpReturnState | null => {
  if (pendingResume?.href.split("?")[0] === pathname) return pendingResume;

  const params = new URLSearchParams(window.location.search);
  if (params.get(FOLLOW_UP_RETURN_PARAM) !== "1") return null;
  const state = readFollowUpReturn();
  if (!state || state.href.split("?")[0] !== pathname) return null;

  pendingResume = state;
  clearFollowUpReturn();
  params.delete(FOLLOW_UP_RETURN_PARAM);
  const next = params.toString();
  window.history.replaceState(
    null,
    "",
    next ? `${pathname}?${next}` : pathname,
  );
  window.setTimeout(() => {
    if (pendingResume === state) pendingResume = null;
  }, 1500);
  return state;
};
