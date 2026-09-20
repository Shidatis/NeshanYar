import React, { useEffect, useMemo, useState } from "react";

interface IResendCodeProps {
  handleResend: VoidFunction;
}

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
    const m = Math.floor(remaining / 60)
      .toString()
      .padStart(2, "0");
    const s = (remaining % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  }, [remaining]);

  const handleResendInner = () => {
    if (remaining > 0) return;
    handleResend();
    setRemaining(initialSeconds);
    setActive(true);
  };

  return (
    <div
      className="body-base "
      role="group"
      aria-label="Resend timer"
    >
      {active && (
        <div className="w-full justify-between flex">
          <span className="text-font-default">ارسال مجدد</span>
          <span className="text-font-accent" aria-live="polite">
            {formatted}{" "} ثانیه
          </span>
        </div>
      )}
      {!active && (
        <button
          onClick={handleResendInner}
          className="text-font-adminADark cursor-pointer w-full text-right"
          title={"ارسال مجدد کد"}
        >
          ارسال مجدد
        </button>
      )}
    </div>
  );
};

export default ResendCode;
