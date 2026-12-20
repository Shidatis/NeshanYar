import PhoneLink from "@/components/PhoneLink";
import type { ReactNode } from "react";
import Button from "st/components/Button";
import type { ComboOption } from "st/components/Form/Combobox/Combobox";
import { useBreakpoint } from "st/components/Table/hook/tableHook";
import { useToast } from "st/hooks/useToast";
import { formatNumber } from "st/utils/parser";
import { cn, toJalali } from "st/utils/utils";
import type { FollowUpProforma } from "../followUpModal.types";
import { usePlanAccess } from "@/modules/dashboard/subscription/usePlanAccess";

const formatDueAt = (dueAt?: string | null) => {
  if (!dueAt) return "—";
  const parsed = toJalali(dueAt, true, true);
  if (typeof parsed === "string") return parsed;
  const isToday = parsed.date === toJalali(Date.now(), true, true).date;
  return `${isToday ? "امروز" : parsed.date}، ساعت ${parsed.time}`;
};

const InfoRow = ({ label, value }: { label: string; value: ReactNode }) => (
  <div className="gap-8x flex flex-col md:flex-row md:items-center md:justify-between">
    <span className="body-base text-font-neutral">{label}</span>
    <span className="body-base text-font-default md:text-end">{value}</span>
  </div>
);

type Props = {
  dueAt?: string | null;
  phone?: string;
  proforma?: FollowUpProforma;
  owner?: ComboOption;
  onSubmit: () => void;
};

const DetailStep = ({ dueAt, phone, proforma, owner, onSubmit }: Props) => {
  const { canOperate } = usePlanAccess();
  const canWriteCrm = canOperate("crm");
  const breakpoint = useBreakpoint();
  const isPhone = breakpoint === "xs" || breakpoint === "sm";
  const { showToast } = useToast();

  const copyPhone = async () => {
    if (!phone) return;
    try {
      await navigator.clipboard.writeText(phone);
      showToast({ content: "شماره تماس کپی شد", type: "success" });
    } catch {
      showToast({ content: "کپی شماره تماس انجام نشد", type: "error" });
    }
  };

  return (
    <div className="gap-24x flex flex-col">
      <div className="gap-16x flex flex-col">
        <InfoRow label="موعد" value={formatDueAt(dueAt)} />
        {phone && (
          <InfoRow
            label="شماره تماس مشتری"
            value={<PhoneLink phone={phone} />}
          />
        )}
        <InfoRow
          label="پیش‌فاکتور"
          value={
            proforma ? (
              <span className="gap-8x inline-flex items-center">
                <span dir="ltr">{proforma.codeLabel}</span>
                <span>—</span>
                <span>{formatNumber(proforma.amountToman)} تومان</span>
              </span>
            ) : (
              "—"
            )
          }
        />
        <InfoRow label="مسئول فعلی پرونده" value={owner?.label ?? "—"} />
      </div>

      <div
        className={cn(
          "border-border-subtle pt-12x gap-8x border-t border-dashed",
          isPhone ? "flex flex-col-reverse" : "grid grid-cols-2",
        )}
      >
        {isPhone ? (
          <>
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
          </>
        ) : (
          <Button color="ghost" isDisabled={!phone} onPress={copyPhone}>
            کپی شماره تماس
          </Button>
        )}
        <Button onPress={onSubmit} planLocked={!canWriteCrm} planFeature="crm">
          ثبت نتیجه
        </Button>
      </div>
    </div>
  );
};

export default DetailStep;
