"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import dynamic from "next/dynamic";
import { PropsWithChildren, useState } from "react";

const isReactQueryDevtoolsEnabled =
  process.env.NEXT_PUBLIC_REACT_QUERY_DEVTOOLS === "true";

const ReactQueryDevtools = isReactQueryDevtoolsEnabled
  ? dynamic(
      () =>
        import("@tanstack/react-query-devtools").then(
          (mod) => mod.ReactQueryDevtools,
        ),
      { ssr: false },
    )
  : null;

const ReactQueryProvider = ({ children }: PropsWithChildren) => {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 5 * 60 * 1000,
            gcTime: 1000 * 60 * 5,
            retry: 0,
            refetchOnWindowFocus: false,
          },
        },
      }),
  );

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      {ReactQueryDevtools ? (
        <ReactQueryDevtools initialIsOpen={false} buttonPosition="top-right" />
      ) : null}
    </QueryClientProvider>
  );
};

export default ReactQueryProvider;
