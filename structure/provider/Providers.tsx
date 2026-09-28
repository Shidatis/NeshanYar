"use client";
import { MyToastRegion, ToastListener } from "st/components/Toast";
import AuthProvider from "./AuthProvider";
import ReactQueryProvider from "./ReactQueryProvider";

interface ProvidersProps {
  children: React.ReactNode;
}

export default function Providers({ children }: ProvidersProps) {
  return (
    <ReactQueryProvider>
      <AuthProvider />
      {children}
      <ToastListener />
      <MyToastRegion />
    </ReactQueryProvider>
  );
}
