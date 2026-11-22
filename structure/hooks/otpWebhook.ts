"use client";

import { useCallback, useEffect, useRef } from "react";
import { normalizeDigits } from "st/utils/parser";

declare global {
  interface OTPCredential extends Credential {
    code: string;
  }
  interface CredentialRequestOptions {
    otp?: {
      transport: string[];
    };
  }
}

export function useWebOtp(setValue: (name: "otpCode", code: string) => void) {
  const pending = useRef<AbortController | null>(null);
  const cancel = useCallback(() => {
    pending.current?.abort();
    pending.current = null;
  }, []);

  useEffect(() => cancel, [cancel]);

  const listen = useCallback(() => {
    cancel();
    if (!("OTPCredential" in window) || !navigator.credentials) return;
    const controller = new AbortController();
    pending.current = controller;
    navigator.credentials
      .get({ otp: { transport: ["sms"] }, signal: controller.signal })
      .then((credential) => {
        if (controller.signal.aborted || !credential || !("code" in credential)) return;
        if (typeof credential.code !== "string") return;
        const code = normalizeDigits(credential.code);
        if (code.length === 5) setValue("otpCode", code);
      })
      .catch(() => {
        // Manual entry stays available after cancellation or timeout.
      });
  }, [cancel, setValue]);

  return { listen, cancel };
}
