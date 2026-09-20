
import OtpCell from "./OtpCell";
import { useState, useEffect, useMemo, useRef, useCallback } from "react";
import ResendCode from "./ResendCode";
import { OtpInputProps } from "st/types/elementTypes";
import { onlyDigits } from "st/utils/parser";
import { useWebOtp } from "st/hooks/otpWebhook";
import { cn } from "st/utils/utils";

export default function OtpInput({
    length = 6,
    value,
    onChange,
    onComplete,
    label,
    autoFocus = true,
    disabled = false,
    name,
    innerClassName,
    handleResend
  }: OtpInputProps) {
    const isControlled = true;
    const [internal, setInternal] = useState<string>(() =>
      onlyDigits(value ?? "").slice(0, length),
    );
  
    // همگام‌سازی در حالت کنترل‌شده
    useEffect(() => {
      if (isControlled) {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setInternal(onlyDigits(value ?? "").slice(0, length));
      }
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [value, length]);
  
    const otp = (isControlled ? onlyDigits(value ?? "") : internal).slice(0, length);
  
    const chars = useMemo(() => {
      const arr = Array.from({ length }, (_, i) => otp[i] ?? "");
      return arr;
    }, [otp, length]);
  
    const inputsRef = useRef<Array<HTMLInputElement | null>>([]);
  
    const setOtp = useCallback(
      (next: string) => {
        const cleaned = onlyDigits(next).slice(0, length);
        if (!isControlled) setInternal(cleaned);
        onChange?.(cleaned);
        if (cleaned.length === length) onComplete?.(cleaned);
      },
      [length, isControlled, onChange, onComplete]
    );

    useWebOtp({
      disabled,
      length,
      setOtp,
      onComplete: (code) => {
        onChange(code);
        onComplete(code);
      },
    });

    const focusIndex = (i: number) => {
      const el = inputsRef.current[i];
      if (el) {
        el.focus();
        // انتخاب متن برای overwrite راحت‌تر
        el.setSelectionRange(0, el.value.length);
      }
    };
  
    useEffect(() => {
      if (autoFocus && !disabled) focusIndex(0);
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);
  
    const handleInputChange = (i: number, raw: string) => {
      // اگر کاربر paste کرد و مرورگر کل string رو داخل یک input ریخت
      const digits = onlyDigits(raw);
  
      if (digits.length === 0) {
        // پاک کردن همین خانه
        const next = otp.slice(0, i) + "" + otp.slice(i + 1);
        setOtp(next);
        return;
      }
  
      if (digits.length === 1) {
        const next = otp.slice(0, i) + digits + otp.slice(i + 1);
        setOtp(next);
      
        if (i < length - 1) {
          focusIndex(i + 1);
        } else {
          // آخرین سلول → خداحافظ فوکوس
          inputsRef.current[i]?.blur();
        }
      
        return;
      }
      
  
      // paste چند رقم
      const before = otp.slice(0, i);
      const after = otp.slice(i + digits.length);
      const merged = (before + digits + after).slice(0, length);
      setOtp(merged);
  
      const nextFocus = Math.min(i + digits.length, length - 1);
      focusIndex(nextFocus);
    };
  
    const handleKeyDown = (i: number, e: React.KeyboardEvent<HTMLInputElement>) => {
      if (disabled) return;
  
      const key = e.key;
  
      if (key === "ArrowLeft") {
        e.preventDefault();
        if (i > 0) focusIndex(i - 1);
        return;
      }
  
      if (key === "ArrowRight") {
        e.preventDefault();
        if (chars[i] && i < length - 1) focusIndex(i + 1);
        return;
      }
  
      if (key === "Backspace") {
        // اگر این خانه پره، پاکش کن
        if (chars[i]) {
          e.preventDefault();
          const next = otp.slice(0, i) + "" + otp.slice(i + 1);
          setOtp(next);
          // فوکوس همینجا بمونه
          focusIndex(i);
          return;
        }
        // اگر خالیه، برو قبلی و اون رو پاک کن
        if (i > 0) {
          e.preventDefault();
          const prev = i - 1;
          const next = otp.slice(0, prev) + "" + otp.slice(prev + 1);
          setOtp(next);
          focusIndex(prev);
        }
        return;
      }
  
      // فقط اعداد (ولی اجازه Tab/Shift/Enter و ...)
      if (key.length === 1 && /\D/.test(key)) {
        e.preventDefault();
      }
    };
  
    const handlePaste = (i: number, e: React.ClipboardEvent<HTMLInputElement>) => {
      if (disabled) return;
      const text = e.clipboardData.getData("text");
      const digits = onlyDigits(text);
      if (!digits) return;
  
      e.preventDefault();
      const before = otp.slice(0, i);
      const after = otp.slice(i + digits.length);
      const merged = (before + digits + after).slice(0, length);
      setOtp(merged);
  
      const nextFocus = Math.min(i + digits.length, length - 1);
      focusIndex(nextFocus);
    };
  
    return (
      <div className="flex flex-col gap-8x w-full text-center">
        {/* Label قابل خواندن برای اسکرین‌ریدر */}
        {label && <span className="body-base text-font-default">{label}</span>}
  
        {/* hidden input برای submit فرم */}
        {name ? <input type="hidden" name={name} value={otp} /> : null}
  
        <div className={cn("flex gap-8x self-center",innerClassName)} dir="ltr">
          {chars.map((ch, i) => (
            <OtpCell
              key={i}
              index={i}
              value={ch}
              disabled={disabled}
              inputRef={(el) => (inputsRef.current[i] = el)}
              onChange={(v) => handleInputChange(i, v)}
              onKeyDown={(e) => handleKeyDown(i, e)}
              onPaste={(e) => handlePaste(i, e)}
              ariaLabel={`${label} - رقم ${i + 1} از ${length}`}
            />
          ))}
        </div>
        <ResendCode handleResend={handleResend}/>
      </div>
    );
  }