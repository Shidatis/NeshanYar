import { API, toSearchParams } from "./api";

/**
 * Server-side fetch helper.
 * - Pass `token` for bearer auth (bearer mode projects).
 * - In cookie mode, forward session cookies via Next.js `cookies()` in the caller's headers.
 */

type CacheOption =
  | RequestCache
  | {
      revalidate?: number | false;
      tags?: string[];
    };

type ServerFetchOptions = Omit<RequestInit, "cache"> & {
  token?: string;
  timeout?: number;
  cache?: CacheOption;
};

export async function serverFetch<T>(
  url: string,
  options: ServerFetchOptions = {},
  params = {},
): Promise<T> {
  const { token, timeout = 10000, headers, cache, ...rest } = options;

  const controller = new AbortController();

  const timer = setTimeout(() => {
    controller.abort();
  }, timeout);

  try {
    const fetchOptions: RequestInit & {
      next?: {
        revalidate?: number | false;
        tags?: string[];
      };
    } = {
      ...rest,
      headers: {
        "Content-Type": "application/json",
        ...(token && {
          Authorization: `Bearer ${token}`,
        }),
        ...headers,
      },
      signal: controller.signal,
    };

    if (typeof cache === "string") {
      fetchOptions.cache = cache;
    }

    if (typeof cache === "object") {
      fetchOptions.next = {
        revalidate: cache.revalidate,
        tags: cache.tags,
      };
    }

    const response = await fetch(
      API + url + `?${toSearchParams(params)}`,
      fetchOptions,
    );

    if (!response.ok) {
      const errorBody = await response.text();
      return;
      throw new Error(
        `Request failed: ${response.status} ${response.statusText}\n${errorBody}`,
      );
    }

    return response.json();
  } finally {
    clearTimeout(timer);
  }
}
