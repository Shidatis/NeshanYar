"use client";
import { createContext, useContext, useEffect, useRef, useState } from "react";
import { ChatEvent } from "./types/chat";

type Handler = (event: ChatEvent) => void;

const SocketCtx = createContext<{
  send: (data: unknown) => void;
  subscribe: (h: Handler) => () => void;
  status: "connecting" | "open" | "closed";
} | null>(null);

export function ChatSocketProvider({
  url,
  children,
}: {
  url: string;
  children: React.ReactNode;
}) {
  const wsRef = useRef<WebSocket | null>(null);
  const handlers = useRef(new Set<Handler>());
  const [status, setStatus] = useState<"connecting" | "open" | "closed">(
    "connecting",
  );

  useEffect(() => {
    let retry = 0;
    let timer: ReturnType<typeof setTimeout>;
    let stopped = false;

    const connect = () => {
      const ws = new WebSocket(url);
      wsRef.current = ws;
      ws.onopen = () => {
        retry = 0;
        setStatus("open");
      };
      ws.onmessage = (e) => {
        const event = JSON.parse(e.data) as ChatEvent;
        handlers.current.forEach((h) => h(event));
      };
      ws.onclose = () => {
        setStatus("closed");
        if (stopped) return;
        // تلاش مجدد با فاصله‌ی افزایشی (سقف ۳۰ ثانیه)
        timer = setTimeout(connect, Math.min(1000 * 2 ** retry++, 30000));
      };
    };
    connect();

    return () => {
      stopped = true;
      clearTimeout(timer);
      wsRef.current?.close();
    };
  }, [url]);

  const send = (data: unknown) => wsRef.current?.send(JSON.stringify(data));
  const subscribe = (h: Handler) => {
    handlers.current.add(h);
    return () => handlers.current.delete(h);
  };

  return (
    <SocketCtx.Provider value={{ send, subscribe, status }}>
      {children}
    </SocketCtx.Provider>
  );
}

export const useChatSocket = () => {
  const ctx = useContext(SocketCtx);
  if (!ctx) throw new Error("useChatSocket must be inside ChatSocketProvider");
  return ctx;
};
