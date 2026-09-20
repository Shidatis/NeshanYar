"use client";

import { useEffect, useRef } from "react";
import { normalizeDigits } from "st/utils/parser";

declare global {
  interface OTPCredential extends Credential {
    code: string;
  }
  interface CredentialRequestOptions {
    otp?: {
      transport: string[];
      signal?: AbortSignal;
    };
  }
}

type UseWebOtpOptions = {
  disabled?: boolean;
  length: number;
  setOtp: (code: string) => void;
  onComplete?: (code: string) => void;
};

/**
 * WebOTP API – خواندن مستقیم OTP از پیامک
 * فقط در اندروید Chrome و مرورگرهای سازگار کار می‌کند
 */
export function useWebOtp({
  disabled = false,
  length,
  setOtp,
  onComplete,
}: UseWebOtpOptions) {
  const activeRef = useRef(false);

  useEffect(() => {
    if (disabled || activeRef.current) return;

    if (
      typeof document !== "undefined" &&
      document.visibilityState !== "visible"
    ) {
      return;
    }

    if (!("OTPCredential" in window) && !("credentials" in navigator)) return;

    const ac = new AbortController();

    navigator.credentials
      .get({
        otp: { transport: ["sms"], signal: ac.signal },
      } as CredentialRequestOptions)
      .then((cred: Credential | OTPCredential | null) => {
        if (!cred || !("code" in cred)) return;

        const code = normalizeDigits(cred.code).slice(0, length);
        if (!code) return;

        setOtp(code);
        if (code.length === length) onComplete?.(code);

        activeRef.current = true;
        ac.abort();
      })
      .catch(() => {
        // AbortError یا عدم پشتیبانی مرورگر – سکوت
      });

    return () => ac.abort();
  }, [disabled, length, setOtp, onComplete]);
}
