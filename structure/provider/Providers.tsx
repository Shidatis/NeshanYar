"use client";
import { MyToastRegion, ToastListener } from "st/components/Toast";
import { useScrollActivity } from "st/hooks/useScrollActivity";
import AuthProvider from "./AuthProvider";
import ReactQueryProvider from "./ReactQueryProvider";

interface ProvidersProps {
  children: React.ReactNode;
}

export default function Providers({ children }: ProvidersProps) {
  useScrollActivity();

  return (
    <ReactQueryProvider>
      <AuthProvider />
      {children}
      <ToastListener />
      <MyToastRegion />
    </ReactQueryProvider>
  );
}
