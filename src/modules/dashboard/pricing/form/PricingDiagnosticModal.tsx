import { useState } from "react";
import { ResponsiveModal } from "st/components/Modal";
import ModalHeader from "@/components/modals/ModalHeader";
import Button from "st/components/Button";

export default function PricingDiagnosticModal({
  svg, message, onClose,
}: { svg: string; message: string; onClose: () => void }) {
  const [zoomed, setZoomed] = useState(false);
  const [failed, setFailed] = useState(false);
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
        <ModalHeader title="خطای محاسبه قیمت" description={message} onOpenChange={changeOpen} />
        {failed ? (
          <p role="status">نمایش تصویر خطا ممکن نیست.</p>
        ) : (
          <>
            <div dir="ltr" className="max-h-[55dvh] w-full overflow-auto rounded-lg border border-border-subtle bg-white p-2">
              {/* Keep server SVG in an image context, outside the page DOM. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                alt="محل خطا در طرح تابلو"
                src={"data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg)}
                className={zoomed ? "h-auto w-[300%] max-w-none" : "h-auto w-full"}
                onError={() => setFailed(true)}
              />
            </div>
            <Button type="button" variant="outlined" onPress={() => setZoomed(!zoomed)}>
              {zoomed ? "نمایش کامل تصویر" : "بزرگ‌نمایی تصویر"}
            </Button>
          </>
        )}
      </div>
    </ResponsiveModal>
  );
}
