import { getAuthStrategy } from "st/lib/auth";

export const API = process.env.NEXT_PUBLIC_API_URL;

type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

type QueryValue = string | number | boolean | null | undefined;
type QueryParam = QueryValue | readonly QueryValue[];
export type QueryParams = Record<string, QueryParam>;

type JSONPrimitive = string | number | boolean | null;
export type JSONValue =
  | JSONPrimitive
  | readonly JSONValue[]
  | { [key: string]: JSONValue };

interface RequestOptions {
  method: HttpMethod;
  body?: JSONValue | FormData;
  params?: QueryParams;
  headers?: HeadersInit;
  signal?: AbortSignal;
  responseType?: "json" | "blob";
  skipAuth?: boolean;
  skipRefresh?: boolean;
}

export function toSearchParams(params: QueryParams): URLSearchParams {
  const sp = new URLSearchParams();

  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null) continue;

    if (Array.isArray(value)) {
      for (const item of value) {
        if (item !== undefined && item !== null) {
          sp.append(key, String(item));
        }
      }
    } else {
      sp.append(key, String(value));
    }
  }

  return sp;
}

export function toSearchParamsFull(params: QueryParams): string {
  return `?${toSearchParams(params)}`;
}

const cleanObject = (obj) => {
  return Object.keys(obj).reduce((acc, key) => {
    if (obj[key] != null) {
      acc[key] = obj[key];
    }
    return acc;
  }, {});
};

export const api = async <T = unknown>(
  url: string,
  {
    method = "GET",
    body,
    params,
    headers,
    signal,
    responseType = "json",
    skipAuth = false,
    skipRefresh = false,
  }: RequestOptions = {
    method: "GET",
  },
): Promise<T> => {
  const searchParams = params ? `?${toSearchParams(params)}` : "";

  const isFormData = body instanceof FormData;
  const isExternalUrl = url.startsWith("http://") || url.startsWith("https://");
  const strategy = getAuthStrategy();
  const auth = strategy.getRequestAuth({ skipAuth, isExternalUrl });

  const requestHeaders: HeadersInit = {
    ...(!isFormData ? { "Content-Type": "application/json" } : {}),
    ...auth.headers,
    ...headers,
  };

  const finalUrl = isExternalUrl
    ? `${url}${searchParams}`
    : `${API}${url}${searchParams}`;

  let response: Response;

  try {
    response = await fetch(finalUrl, {
      method,
      credentials: auth.credentials,
      headers: requestHeaders,
      body: isFormData
        ? body
        : body
          ? JSON.stringify(cleanObject(body))
          : undefined,
      signal,
    });
  } catch (err) {
    throw new Error("ارتباط با سرور برقرار نشد. لطفاً دوباره تلاش کنید", {
      cause: err,
    });
  }

  if (response.status === 401) {
    const action = await strategy.handleUnauthorized({
      url,
      skipRefresh,
      isExternalUrl,
    });

    if (action === "retry") {
      return api<T>(url, {
        method,
        body,
        params,
        headers,
        signal,
        responseType,
        skipAuth,
        skipRefresh: true,
      });
    }
  }

  if (!response.ok) {
    let errorText = "";

    try {
      errorText = await response.text();
    } catch {
      errorText = method === "GET" ? "خطا در دریافت داده" : "خطا در ارسال داده";
    }

    let errorMessage = errorText;
    let parsedBody: unknown = null;

    try {
      const parsed = JSON.parse(errorText) as any;
      parsedBody = parsed;
      errorMessage = parsed?.message || parsed?.data || errorText;
    } catch {}

    const error = new Error(errorMessage) as any;
    error.status = response.status;
    error.body = parsedBody ?? errorText;
    error.url = finalUrl;
    error.method = method;

    throw error;
  }

  if (
    response.status === 204 ||
    response.headers.get("content-length") === "0"
  ) {
    return {} as T;
  }

  const contentType = response.headers.get("content-type");

  if (responseType === "blob") {
    if (contentType?.includes("application/json")) {
      const parsed = (await response.json()) as {
        message?: string;
        data?: string;
      };
      throw new Error(parsed?.message || parsed?.data || "خطا در دریافت فایل");
    }

    return (await response.blob()) as T;
  }

  if (contentType?.includes("application/json")) {
    return response.json();
  }

  const text = await response.text();

  try {
    return JSON.parse(text);
  } catch {
    return {
      message: text,
      success: true,
      _rawText: text,
    } as T;
  }
};
