import { useState } from "react";
import { ResponsiveModal } from "st/components/Modal";
import ModalHeader from "@/components/modals/ModalHeader";
import Button from "st/components/Button";
import type { DiagnosticImage } from "./pricingDiagnostic";

function Diagram({ label, svg }: DiagnosticImage) {
  const [zoomed, setZoomed] = useState(false);
  const [failed, setFailed] = useState(false);
  // The service sometimes wraps a wide viewBox in a square viewport.
  const source = svg.replace(/^<svg\b[^>]*>/i, (root) =>
    /\sviewBox\s*=/.test(root)
      ? root.replace(/\s(?:width|height)\s*=\s*(["'])[^"']*\1/gi, "")
      : root,
  );
  return (
    <figure className="gap-8x flex min-w-0 flex-col">
      <figcaption className="gap-8x flex flex-wrap items-center justify-between">
        <span className="body-base font-bold">{label}</span>
        {!failed && (
          <Button
            type="button"
            size="md"
            variant="outlined"
            aria-label={`${zoomed ? "نمایش کامل" : "بزرگ‌نمایی"} ${label}`}
            onPress={() => setZoomed(!zoomed)}
          >
            {zoomed ? "نمایش کامل" : "بزرگ‌نمایی"}
          </Button>
        )}
      </figcaption>
      {failed ? (
        <p role="status">نمایش این تصویر ممکن نیست.</p>
      ) : (
        <div
          dir="ltr"
          className="border-border-subtle max-h-[42dvh] w-full overflow-auto rounded-lg border bg-white p-2"
        >
          {/* Keep server SVG isolated from the page DOM. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            alt={label}
            src={
              "data:image/svg+xml;charset=utf-8," + encodeURIComponent(source)
            }
            className={zoomed ? "h-auto w-[300%] max-w-none" : "h-auto w-full"}
            onError={() => setFailed(true)}
          />
        </div>
      )}
    </figure>
  );
}

export default function PricingDiagnosticModal({
  images,
  message,
  onClose,
}: {
  images: DiagnosticImage[];
  message: string;
  onClose: () => void;
}) {
  if (!images.length) return null;
  const changeOpen = (open: boolean) => {
    if (!open) onClose();
  };
  return (
    <ResponsiveModal
      isOpen
      onOpenChange={changeOpen}
      modalName="خطای محاسبه قیمت"
      desktopModalClassName="w-[760px] max-w-[92vw]"
    >
      <div className="gap-16x flex min-w-0 flex-col">
        <ModalHeader
          title="خطای محاسبه قیمت"
          description={message}
          onOpenChange={changeOpen}
        />
        <div className="max-h-[65dvh] min-w-0 overflow-y-auto">
          {images.map((image, index) => (
            <div
              key={index}
              className="border-border-subtle py-12x border-b last:border-b-0"
            >
              <Diagram {...image} />
            </div>
          ))}
        </div>
      </div>
    </ResponsiveModal>
  );
}
