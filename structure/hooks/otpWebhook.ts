"use client";

import { useEffect, useEffectEvent } from "react";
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

type UseWebOtpOptions = {
  disabled?: boolean;
  onCode: (code: string) => void;
};

/**
 * WebOTP API – خواندن مستقیم OTP از پیامک
 * فقط در اندروید Chrome و مرورگرهای سازگار کار می‌کند
 */
export function useWebOtp({ disabled = false, onCode }: UseWebOtpOptions) {
  const applyCode = useEffectEvent(onCode);

  useEffect(() => {
    if (disabled) return;

    if (
      typeof document !== "undefined" &&
      document.visibilityState !== "visible"
    ) {
      return;
    }

    if (!("OTPCredential" in window) || !navigator.credentials) return;

    const ac = new AbortController();

    navigator.credentials
      .get({
        otp: { transport: ["sms"] },
        signal: ac.signal,
      })
      .then((cred: Credential | OTPCredential | null) => {
        if (ac.signal.aborted || !cred || !("code" in cred)) return;

        const code = normalizeDigits(cred.code);
        if (code) applyCode(code);
      })
      .catch(() => {
        // AbortError یا عدم پشتیبانی مرورگر – سکوت
      });

    return () => ac.abort();
  }, [disabled]);
}
