"use client";

import { useState } from "react";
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

const units = [
  { id: "cm", label: "سانتی‌متر" },
  { id: "mm", label: "میلی‌متر" },
  { id: "inch", label: "اینچ" },
];

export default function SketchPageSetup({
  session,
  initiallyOpen = false,
}: {
  session: SketchSession;
  /** Only when boot created a new design (context change / clear). */
  initiallyOpen?: boolean;
}) {
  const [open, setOpen] = useState(initiallyOpen);
  const initialDoc = session.documentStore.getState().getDocument();
  const initialUnit: DisplayUnit =
    initialDoc.displayUnit === "mm" || initialDoc.displayUnit === "inch"
      ? initialDoc.displayUnit
      : "cm";
  const [unit, setUnit] = useState<DisplayUnit>(initialUnit);
  const [width, setWidth] = useState(() =>
    String(
      Number(
        fromDocumentUnit(initialDoc.page.width, initialUnit).toFixed(6),
      ),
    ),
  );
  const [height, setHeight] = useState(() =>
    String(
      Number(
        fromDocumentUnit(initialDoc.page.height, initialUnit).toFixed(6),
      ),
    ),
  );
  const [error, setError] = useState("");

  return (
    <ResponsiveModal
      isOpen={open}
      onOpenChange={setOpen}
      modalName="تنظیم زمینه"
      desktopModalClassName="w-full max-w-[600px]"
    >
      <form
        className="flex flex-col gap-16x"
        onSubmit={(event) => {
          event.preventDefault();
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
            if (next !== "cm" && next !== "mm" && next !== "inch") return;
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
        <div className="grid grid-cols-2 gap-16x">
          <NumberInput
            label={"عرض (" + unit + ")"}
            value={width}
            onChange={(value) => setWidth(value ?? "")}
            decimalLength={6}
            allowNegative={false}
          />
          <NumberInput
            label={"ارتفاع (" + unit + ")"}
            value={height}
            onChange={(value) => setHeight(value ?? "")}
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
          submitButtonText="اعمال و شروع طراحی"
        />
      </form>
    </ResponsiveModal>
  );
}
