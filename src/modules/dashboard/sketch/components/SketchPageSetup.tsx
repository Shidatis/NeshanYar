"use client";

import { useState } from "react";
import { useModalController, type ModalRefType } from "st/hooks/ModalRef";
import { ResponsiveModal } from "st/components/Modal";
import ModalHeader from "@/components/modals/ModalHeader";
import ModalFooter from "@/components/modals/ModalFooter";
import NumberInput from "st/components/Form/NumberInput";
import Combobox from "st/components/Form/Combobox/Combobox";
import {
  fromDocumentUnit,
  toDocumentUnit,
  type DisplayUnit,
} from "../domain/documents";
import type { SketchSession } from "../application/editor/SketchSession";
import { usePlanAccess } from "@/modules/dashboard/subscription/usePlanAccess";
import { useNotifyPlanLock } from "@/modules/dashboard/subscription/planLockNotice";

const units = [
  { id: "cm", label: "سانتی‌متر" },
  { id: "mm", label: "میلی‌متر" },
  // { id: "inch", label: "اینچ" },
];

export default function SketchPageSetup({
  session,
  ref,
}: {
  session: SketchSession;
  ref: ModalRefType;
}) {
  const { canOperate } = usePlanAccess();
  const canWriteDesign = canOperate("design");
  const notifyPlanLock = useNotifyPlanLock();
  const initialDoc = session.documentStore.getState().getDocument();
  const initialUnit: DisplayUnit =
    initialDoc.displayUnit === "mm" || initialDoc.displayUnit === "inch"
      ? initialDoc.displayUnit
      : "cm";
  const [unit, setUnit] = useState<DisplayUnit>(initialUnit);
  const [width, setWidth] = useState(() =>
    String(
      Number(fromDocumentUnit(initialDoc.page.width, initialUnit).toFixed(6)),
    ),
  );
  const [height, setHeight] = useState(() =>
    String(
      Number(fromDocumentUnit(initialDoc.page.height, initialUnit).toFixed(6)),
    ),
  );
  const [error, setError] = useState("");
  const { isOpen: open, setIsOpen: setOpen } = useModalController({
    ref,
    onOpen: () => {
      const document = session.documentStore.getState().getDocument();
      const nextUnit = document.displayUnit ?? "cm";
      setUnit(nextUnit);
      setWidth(String(Number(fromDocumentUnit(document.page.width, nextUnit).toFixed(6))));
      setHeight(String(Number(fromDocumentUnit(document.page.height, nextUnit).toFixed(6))));
      setError("");
    },
  });

  return (
    <ResponsiveModal
      isOpen={open}
      onOpenChange={setOpen}
      modalName="تنظیم زمینه"
      desktopModalClassName="w-full max-w-[600px]"
    >
      <form
        className="gap-16x flex flex-col"
        onSubmit={(event) => {
          event.preventDefault();
          if (!canWriteDesign) {
            notifyPlanLock?.("design");
            return;
          }
          const w = toDocumentUnit(Number(width), unit);
          const h = toDocumentUnit(Number(height), unit);
          if (![w, h].every((value) => Number.isFinite(value) && value > 0)) {
            setError("عرض و ارتفاع باید عددی بزرگ‌تر از صفر باشند.");
            return;
          }
          session.documentStore.getState().applyChange(
            {
              page: { width: w, height: h },
              document: { displayUnit: unit },
            },
            "ابعاد و واحد زمینه تنظیم شد",
          );
          session.fitToPage();
          setOpen(false);
        }}
      >
        <ModalHeader title="ابعاد زمینه" onOpenChange={setOpen} />
        <Combobox
          label="واحد"
          items={units}
          value={units.find((option) => option.id === unit) ?? null}
          hasClear={false}
          portal
          onChange={(option) => {
            const next = option?.id;
            if (next !== "cm" && next !== "mm") return;
            const convert = (value: string) =>
              value.trim() && Number.isFinite(Number(value))
                ? String(
                    Number(
                      fromDocumentUnit(
                        toDocumentUnit(Number(value), unit),
                        next,
                      ).toFixed(6),
                    ),
                  )
                : value;
            setWidth(convert(width));
            setHeight(convert(height));
            setUnit(next);
          }}
        />
        <div className="gap-16x grid grid-cols-2">
          <NumberInput
            label={"ارتفاع (" + unit + ")"}
            value={height}
            onChange={(value) => setHeight(value ?? "")}
            decimalLength={6}
            allowNegative={false}
          />
          <NumberInput
            label={"عرض (" + unit + ")"}
            value={width}
            onChange={(value) => setWidth(value ?? "")}
            decimalLength={6}
            allowNegative={false}
          />
        </div>
        {error && (
          <p role="alert" className="text-font-error">
            {error}
          </p>
        )}
        <ModalFooter
          onOpenChange={setOpen}
          submitButtonText="اعمال ابعاد"
          planLocked={!canWriteDesign} planFeature="design"
        />
      </form>
    </ResponsiveModal>
  );
}
