"use client";
import { initPwaInstallCapture } from "@/modules/pwa/pwaInstall.store";
import { registerServiceWorker } from "@/modules/pwa/registerServiceWorker";
import { MyToastRegion, ToastListener } from "st/components/Toast";
import { useScrollActivity } from "st/hooks/useScrollActivity";
import AppearanceSync from "./AppearanceSync";
import AuthProvider from "./AuthProvider";
import ReactQueryProvider from "./ReactQueryProvider";

initPwaInstallCapture();
registerServiceWorker();

interface ProvidersProps {
  children: React.ReactNode;
}

export default function Providers({ children }: ProvidersProps) {
  useScrollActivity();

  return (
    <ReactQueryProvider>
      <AppearanceSync />
      <AuthProvider />
      {children}
      <ToastListener />
      <MyToastRegion />
    </ReactQueryProvider>
  );
}
