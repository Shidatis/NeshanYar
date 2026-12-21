import React, { useEffect, useMemo, useState } from "react";

interface IResendCodeProps {
  handleResend: VoidFunction;
}

const toPersianDigits = (value: string) =>
  value.replace(/\d/g, (digit) => "۰۱۲۳۴۵۶۷۸۹"[Number(digit)] ?? digit);

const ResendCode: React.FC<IResendCodeProps> = ({ handleResend }) => {
  const initialSeconds = 120;

  const [remaining, setRemaining] = useState<number>(initialSeconds);
  const [active, setActive] = useState<boolean>(true);

  useEffect(() => {
    if (!active) return;

    const t = setInterval(() => {
      setRemaining((r) => {
        if (r <= 1) {
          clearInterval(t);
          setActive(false);
          return 0;
        }
        return r - 1;
      });
    }, 1000);

    return () => clearInterval(t);
  }, [active]);

  const formatted = useMemo(() => {
    const m = Math.floor(remaining / 60);
    const s = (remaining % 60).toString().padStart(2, "0");
    return toPersianDigits(`${m}:${s}`);
  }, [remaining]);

  const handleResendInner = () => {
    if (remaining > 0) return;
    handleResend();
    setRemaining(initialSeconds);
    setActive(true);
  };

  return (
    <div
      className="body-base gap-8x flex w-full items-start justify-end justify-between"
      role="group"
      aria-label="ارسال مجدد کد"
    >
      {active ? (
        <>
          <span className="text-font-neutral flex-1 text-start">
            ارسال مجدد کد یکبار مصرف
          </span>
          <span
            className="body-Mbase text-font-default shrink-0"
            aria-live="polite"
          >
            {formatted} دقیقه
          </span>
        </>
      ) : (
        <button
          type="button"
          onClick={handleResendInner}
          className="body-base text-font-brand w-full cursor-pointer text-start underline-offset-4 hover:underline"
          title="ارسال مجدد کد یکبار مصرف"
        >
          ارسال مجدد کد یکبار مصرف
        </button>
      )}
    </div>
  );
};

export default ResendCode;
