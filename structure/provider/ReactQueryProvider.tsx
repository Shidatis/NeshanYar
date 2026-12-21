"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
// import dynamic from "next/dynamic";
import { PropsWithChildren, useState } from "react";

// const isReactQueryDevtoolsEnabled =
//   process.env.NEXT_PUBLIC_REACT_QUERY_DEVTOOLS === "true";

// const ReactQueryDevtools = isReactQueryDevtoolsEnabled
//   ? dynamic(
//       () =>
//         import("@tanstack/react-query-devtools").then(
//           (mod) => mod.ReactQueryDevtools,
//         ),
//       { ssr: false },
//     )
//   : null;

/**
 * st/lib/api wraps a failed fetch() (no HTTP response: offline, DNS, CORS, timeout)
 * in an Error whose cause is the fetch TypeError and which has no status.
 * Any error carrying a status came from the backend and is never retried.
 */
const isNetworkError = (error: unknown) => {
  const err = error as { status?: unknown; cause?: unknown } | null;
  return (
    !!err &&
    err.status === undefined &&
    (err.cause instanceof TypeError || error instanceof TypeError)
  );
};

const retryNetworkErrorOnce = (failureCount: number, error: unknown) =>
  failureCount < 1 && isNetworkError(error);

const ReactQueryProvider = ({ children }: PropsWithChildren) => {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 5 * 60 * 1000,
            gcTime: 1000 * 60 * 5,
            retry: retryNetworkErrorOnce,
            refetchOnWindowFocus: false,
          },
        },
      }),
  );

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      {/* {ReactQueryDevtools ? (
        <ReactQueryDevtools initialIsOpen={false} buttonPosition="top-right" />
      ) : null} */}
    </QueryClientProvider>
  );
};

export default ReactQueryProvider;
