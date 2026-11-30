"use client";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { io, type Socket } from "socket.io-client";
import type { ChatEvent } from "./types/chat";
import { parseChatEvent } from "./utils/parseChatEvent";

type Status = "connecting" | "open" | "closed";
type Handler = (event: ChatEvent) => void;

type SocketContextValue = {
  subscribe: (h: Handler) => () => void;
  status: Status;
  emit: (event: string, payload?: unknown) => void;
};

const SocketCtx = createContext<SocketContextValue | null>(null);

interface ChatSocketProviderProps {
  url: string;
  namespace: string;
  token?: string;
  withCredentials?: boolean;
  children: React.ReactNode;
}

const joinUrl = (url: string, namespace: string) => {
  const base = url.replace(/\/$/, "");
  const nsp = namespace.startsWith("/") ? namespace : `/${namespace}`;
  return `${base}${nsp}`;
};

export function ChatSocketProvider({
  url,
  namespace,
  token,
  withCredentials = false,
  children,
}: ChatSocketProviderProps) {
  const handlers = useRef(new Set<Handler>());
  const socketRef = useRef<Socket | null>(null);
  const pendingEmitsRef = useRef<Array<[string, unknown?]>>([]);
  const connectionKey = `${joinUrl(url, namespace)}|${token ?? ""}|${String(withCredentials)}`;
  const [status, setStatus] = useState<Status>("connecting");
  const [activeConnectionKey, setActiveConnectionKey] = useState(connectionKey);

  // Reset status when connection identity changes (avoid setState inside effect).
  if (activeConnectionKey !== connectionKey) {
    setActiveConnectionKey(connectionKey);
    setStatus("connecting");
  }

  useEffect(() => {
    const target = joinUrl(url, namespace);

    const socket = io(target, {
      auth: token ? { token } : undefined,
      withCredentials,
      // polling first helps through proxies; upgrades to websocket
      transports: ["polling", "websocket"],
      reconnection: true,
    });
    socketRef.current = socket;

    const flushPendingEmits = () => {
      if (!pendingEmitsRef.current.length) return;
      const queued = pendingEmitsRef.current;
      pendingEmitsRef.current = [];
      queued.forEach(([event, payload]) => {
        socket.emit(event, payload);
      });
    };

    socket.on("connect", () => {
      setStatus("open");
      flushPendingEmits();
    });
    socket.on("disconnect", () => {
      setStatus("closed");
    });
    socket.io.on("reconnect_attempt", () => {
      setStatus("connecting");
    });
    socket.io.on("reconnect", () => {
      flushPendingEmits();
    });
    socket.on("connect_error", () => {
      setStatus("closed");
    });

    socket.onAny((name: string, payload?: unknown) => {
      const event = parseChatEvent(name, payload);
      if (!event) return;
      handlers.current.forEach((h) => h(event));
    });

    return () => {
      pendingEmitsRef.current = [];
      socketRef.current = null;
      socket.removeAllListeners();
      socket.io.removeAllListeners();
      socket.disconnect();
    };
  }, [url, namespace, token, withCredentials]);

  const subscribe = useCallback((h: Handler) => {
    handlers.current.add(h);
    return () => {
      handlers.current.delete(h);
    };
  }, []);

  const emit = useCallback((event: string, payload?: unknown) => {
    const socket = socketRef.current;
    if (socket?.connected) {
      socket.emit(event, payload);
      return;
    }
    pendingEmitsRef.current.push([event, payload]);
  }, []);

  const value = useMemo(
    () => ({ subscribe, status, emit }),
    [subscribe, status, emit],
  );

  return <SocketCtx.Provider value={value}>{children}</SocketCtx.Provider>;
}

export const useChatSocket = () => {
  const ctx = useContext(SocketCtx);
  if (!ctx) throw new Error("useChatSocket must be inside ChatSocketProvider");
  return ctx;
};
