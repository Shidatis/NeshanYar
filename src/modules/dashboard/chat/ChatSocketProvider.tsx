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
    console.info("[chat-socket] connecting", { target, namespace });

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
        console.info("[chat-socket] flush emit", { event, payload });
        socket.emit(event, payload);
      });
    };

    socket.on("connect", () => {
      console.info("[chat-socket] connected", {
        id: socket.id,
        transport: socket.io.engine.transport.name,
      });
      setStatus("open");
      flushPendingEmits();
    });
    socket.on("disconnect", (reason) => {
      console.warn("[chat-socket] disconnected", { reason, id: socket.id });
      setStatus("closed");
    });
    socket.io.on("reconnect_attempt", (attempt) => {
      console.info("[chat-socket] reconnect_attempt", { attempt });
      setStatus("connecting");
    });
    socket.io.on("reconnect", (attempt) => {
      console.info("[chat-socket] reconnected", { attempt, id: socket.id });
      flushPendingEmits();
    });
    socket.on("connect_error", (error) => {
      console.error("[chat-socket] connect_error", {
        message: error.message,
        name: error.name,
      });
      setStatus("closed");
    });

    socket.onAny((name: string, payload?: unknown) => {
      // Always visible in default console levels while debugging delivery.
      console.info("[chat-socket] incoming", { name, payload });
      const event = parseChatEvent(name, payload);
      if (!event) {
        console.warn("[chat-socket] ignored event", { name, payload });
        return;
      }
      console.info("[chat-socket] event", event);
      handlers.current.forEach((h) => h(event));
    });

    return () => {
      console.info("[chat-socket] cleanup disconnect", { target });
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
    console.info("[chat-socket] queue emit until connected", { event, payload });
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
