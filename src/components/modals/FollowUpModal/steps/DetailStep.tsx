import PhoneLink from "@/components/PhoneLink";
import { useState, type ReactNode } from "react";
import Button from "st/components/Button";
import Combobox, {
  type ComboOption,
} from "st/components/Form/Combobox/Combobox";
import { formatNumber } from "st/utils/parser";
import { toJalali } from "st/utils/utils";
import type { FollowUpProforma } from "../followUpModal.types";

const formatDueAt = (dueAt: string) => {
  const { date, time } = toJalali(dueAt, true, true);
  const isToday = date === toJalali(Date.now(), true, true).date;
  return `${isToday ? "امروز" : date}، ساعت ${time}`;
};

const InfoRow = ({ label, value }: { label: string; value: ReactNode }) => (
  <div className="gap-8x flex flex-col md:flex-row md:items-center md:justify-between">
    <span className="body-base text-font-neutral">{label}</span>
    <span className="body-base text-font-default md:text-end">{value}</span>
  </div>
);

type Props = {
  dueAt: string;
  phone: string;
  proforma?: FollowUpProforma;
  owner: ComboOption;
  ownerOptions: ComboOption[];
  onSaveOwner: (owner: ComboOption) => void;
  onSubmit: () => void;
};

/** جزئیات اقدام + انتخاب مسئول پرونده */
const DetailStep = ({
  dueAt,
  phone,
  proforma,
  owner,
  ownerOptions,
  onSaveOwner,
  onSubmit,
}: Props) => {
  const [selectedOwner, setSelectedOwner] = useState<ComboOption | null>(null);
  const canSaveOwner = !!selectedOwner && selectedOwner.id !== owner.id;

  return (
    <div className="gap-24x flex flex-col">
      <div className="gap-16x flex flex-col">
        <InfoRow label="موعد" value={formatDueAt(dueAt)} />
        <InfoRow label="شماره تماس مشتری" value={<PhoneLink phone={phone} />} />
        <InfoRow
          label="پیش‌فاکتور"
          value={
            proforma
              ? `#${proforma.code} — ${formatNumber(proforma.amountToman)} تومان`
              : "—"
          }
        />
      </div>

      <div className="bg-surface-default rounded-12r p-16x gap-12x flex flex-col">
        <p className="body-base text-font-neutral">
          مسئول فعلی پرونده: {owner.label}
        </p>
        <div className="gap-12x flex flex-col md:flex-row md:items-end">
          <Combobox
            label="انتخاب مسئول پرونده"
            items={ownerOptions}
            value={selectedOwner}
            onChange={setSelectedOwner}
            state={selectedOwner ? "withValue" : "default"}
            placeholder="مسئول پرونده را انتخاب کنید"
            className="min-w-0 md:flex-1"
            portal
          />
          <Button
            variant="outlined"
            color="primary"
            className="w-full shrink-0 md:w-auto"
            isDisabled={!canSaveOwner}
            onPress={() => {
              if (!selectedOwner) return;
              onSaveOwner(selectedOwner);
              setSelectedOwner(null);
            }}
          >
            ذخیره تغییرات
          </Button>
        </div>
      </div>

      <div className="border-border-subtle pt-12x gap-8x flex flex-col-reverse border-t border-dashed md:grid md:grid-cols-3">
        <Button
          color="ghost"
          isDisabled={!phone}
          onPress={() => {
            window.location.href = `tel:${phone}`;
          }}
        >
          تماس
        </Button>
        <Button
          color="ghost"
          isDisabled={!phone}
          onPress={() => {
            window.location.href = `sms:${phone}`;
          }}
        >
          پیامک
        </Button>
        <Button onPress={onSubmit}>ثبت پیگیری</Button>
      </div>
    </div>
  );
};

export default DetailStep;
