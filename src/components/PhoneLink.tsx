import type { ReactNode } from "react";
import { cn } from "st/utils/utils";

const toDialable = (phone: string) =>
  phone
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[^\d+]/g, "");

/** Phone number as a one-tap tel: link; keeps the surrounding text style. */
const PhoneLink = ({
  phone,
  fallback = "—",
  className,
}: {
  phone?: string | null;
  fallback?: ReactNode;
  className?: string;
}) => {
  const dialable = phone ? toDialable(phone) : "";
  if (!phone || !dialable) return <>{phone || fallback}</>;

  return (
    <a
      href={`tel:${dialable}`}
      dir="ltr"
      className={cn("hover:underline", className)}
      onClick={(e) => e.stopPropagation()}
      onPointerDown={(e) => e.stopPropagation()}
      onKeyDown={(e) => e.stopPropagation()}
    >
      {phone}
    </a>
  );
};

export default PhoneLink;
