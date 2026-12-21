import { api,JSONValue, QueryParams } from "st/lib/api";
import {
  useQuery,
  useMutation,
  useQueryClient,
  useInfiniteQuery,
} from "@tanstack/react-query";
import type {
  InfiniteData,
  QueryKey,
  UseInfiniteQueryOptions,
} from "@tanstack/react-query";
import type { UseQueryOptions } from "@tanstack/react-query";
import { useEffect, useRef } from "react";
import { useToast } from "./useToast";
import type { ToastVariant } from "st/components/Toast";

// ------------------- GET (Query) -------------------
type UseApiQueryOptions<TData, TError = Error> = {
  url: string;
  params?: QueryParams;
  queryKey: readonly unknown[];
  queryOptions?: Partial<UseQueryOptions<TData, TError>>;
  onSuccess?: (data: TData) => void;
  onError?: (error: any) => void;
  hasToast?: boolean;
};

export const useApiQuery = <TData = unknown, TError = Error>({
  url,
  params: realParams,
  queryKey,
  queryOptions,
  onSuccess,
  onError,
  hasToast = true,
}: UseApiQueryOptions<TData, TError>) => {
  const queryClient = useQueryClient();

  const { showToast } = useToast();

  const params = cleanObject(realParams);

  const query = useQuery<TData, TError>({
    queryKey: [...queryKey, url, params],
    queryFn: async ({ signal }) => {
      try {
        return await api<TData>(url, { method: "GET", params, signal });
      } catch (err: any) {
        if (isAbortError(err)) {
          return new Promise(() => {});
        }

        if (hasToast)
          showToast({
            type: "error",
            content: err?.message || "خطا در دریافت داده‌ها",
            hasCopy: false,
            duration: 2000,
          });
        onError?.(err);
        throw err;
      }
    },
    ...queryOptions,
  });

  const dataUpdatedAtRef = useRef(query.dataUpdatedAt);

  useEffect(() => {
    if (
      query.data !== undefined &&
      onSuccess &&
      query.dataUpdatedAt !== dataUpdatedAtRef.current &&
      query.dataUpdatedAt !== 0
    ) {
      dataUpdatedAtRef.current = query.dataUpdatedAt;
      onSuccess(query.data);
    }
  }, [query.data, query.dataUpdatedAt, onSuccess]);

  return {
    ...query,
    cancel: () => queryClient.cancelQueries({ queryKey }),
  };
};

// ------------------- POST / PUT / PATCH / DELETE (Mutation) -------------------
type UseApiMutationOptions<TData, TVariables = unknown> = {
  url: string;
  method?: "POST" | "PUT" | "PATCH" | "DELETE";
  onSuccess?: (data: TData, variables: TVariables) => void;
  onError?:
    | ((
        error: Error,
        variables: TVariables,
        onMutateResult: unknown,
      ) => Promise<unknown> | unknown)
    | undefined;
  invalidateQueries?: readonly QueryKey[];
  headers?: HeadersInit;
  params?: QueryParams;
  hasToast?: boolean;
  successMessage?: string;
  successVariant?: ToastVariant;
  hasSuccessToast?: boolean;
  hasErrorToast?: boolean;
  responseType?: "json" | "blob";
};

export const useApiMutation = <TData = unknown, TVariables = unknown>({
  url,
  method = "POST",
  onSuccess,
  onError,
  headers,
  params,
  invalidateQueries,
  hasErrorToast = true,
  hasSuccessToast = true,
  successMessage,
  successVariant = "success",
  responseType = "json",
}: UseApiMutationOptions<TData, TVariables>) => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();
  // console.log(url);
  const mutation = useMutation<TData, Error, { url: string; body: TVariables }>(
    {
      mutationFn: ({ url: overrideUrl, body }) =>
        api<TData>(overrideUrl ?? url, {
          method,
          body: body as JSONValue | FormData | undefined,
          params,
          headers,
          responseType,
        }),
      onSuccess: (data, { body }) => {
        invalidateQueries?.forEach((key) =>
          queryClient.invalidateQueries({ queryKey: key, exact: false }),
        );

        if (hasSuccessToast)
          showToast({
            type: successVariant,
            content: successMessage ?? "عملیات با موفقیت انجام شد",
            hasClose: true,
            hasCopy: false,
            duration: 2000,
          });

        onSuccess?.(data, body);
      },
      onError: (err, { body }, context) => {
        if (isAbortError(err)) return;

        if (hasErrorToast)
          showToast({
            type: "error",
            content: err?.message,
            hasClose: true,
            hasCopy: false,
            duration: 3000,
          });

        return onError?.(err, body, context);
      },
    },
  );

  const mutate = (body: TVariables, overrideUrl?: string) => {
    mutation.mutate({ body, url: overrideUrl ?? url });
  };

  return {
    ...mutation,
    mutate,
  };
};

type UseApiInfiniteQueryOptions<
  TQueryFnData = unknown,
  TError = Error,
  TPageParam = number,
> = {
  url: string;

  params?:
    | Record<string, string | number | boolean | undefined>
    | ((ctx: { pageParam: TPageParam }) => Record<string, any>);

  queryKey: readonly unknown[];

  initialPageParam?: TPageParam;

  getNextPageParam: (
    lastPage: TQueryFnData,
    allPages: TQueryFnData[],
    lastPageParam: TPageParam,
    allPageParams: TPageParam[],
  ) => TPageParam | undefined | null;

  queryOptions?: Omit<
    UseInfiniteQueryOptions<
      TQueryFnData,
      TError,
      InfiniteData<TQueryFnData>,
      QueryKey,
      TPageParam
    >,
    "queryKey" | "queryFn" | "initialPageParam" | "getNextPageParam"
  >;

  onSuccess?: (data: InfiniteData<TQueryFnData>) => void;
  onError?: (error: any) => void;

  hasToast?: boolean;
};

export const useApiInfiniteQuery = <
  TQueryFnData = unknown,
  TError = Error,
  TPageParam = number,
>({
  url,
  params: rawParams,
  queryKey,
  queryOptions,
  initialPageParam,
  getNextPageParam,
  onSuccess,
  onError,
  hasToast = true,
}: UseApiInfiniteQueryOptions<TQueryFnData, TError, TPageParam>) => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const query = useInfiniteQuery<
    TQueryFnData,
    TError,
    InfiniteData<TQueryFnData>,
    QueryKey,
    TPageParam
  >({
    queryKey: [...queryKey, url, rawParams],

    initialPageParam: (initialPageParam ?? (1 as TPageParam)) as TPageParam,

    getNextPageParam,

    queryFn: async ({ pageParam, signal }) => {
      try {
        const typedPageParam = pageParam as TPageParam;

        const params =
          typeof rawParams === "function"
            ? rawParams({ pageParam: typedPageParam })
            : cleanObject({
                ...rawParams,
                page: typedPageParam,
              });

        return await api<TQueryFnData>(url, {
          method: "GET",
          params,
          signal,
        });
      } catch (err: any) {
        if (isAbortError(err)) {
          return new Promise(() => {});
        }

        if (hasToast) {
          showToast({
            type: "error",
            content: err?.message || "خطا در دریافت داده‌ها",
            hasCopy: false,
            duration: 2000,
          });
        }

        onError?.(err);
        throw err;
      }
    },

    ...queryOptions,
  });

  const dataUpdatedAtRef = useRef(query.dataUpdatedAt);

  useEffect(() => {
    if (
      query.data &&
      onSuccess &&
      query.dataUpdatedAt !== 0 &&
      query.dataUpdatedAt !== dataUpdatedAtRef.current
    ) {
      dataUpdatedAtRef.current = query.dataUpdatedAt;
      onSuccess(query.data);
    }
  }, [query.data, query.dataUpdatedAt, onSuccess]);

  return {
    ...query,

    cancel: () =>
      queryClient.cancelQueries({
        queryKey,
      }),
  };
};
export const isAbortError = (err: unknown): boolean => {
  if (!err || typeof err !== "object") return false;
  const error = err as { name?: string; message?: string; cause?: unknown };

  if (error.name === "AbortError") return true;
  if (
    typeof error.message === "string" &&
    /aborted a request|The operation was aborted|AbortError/i.test(
      error.message,
    )
  ) {
    return true;
  }
  if (error.cause) return isAbortError(error.cause);
  return false;
};

const cleanObject = (obj) => {
  if (obj)
    return Object.keys(obj).reduce((acc, key) => {
      if (obj[key] != null && obj[key] !== "") {
        acc[key] = obj[key];
      }
      return acc;
    }, {});
};
