import PhoneLink from "@/components/PhoneLink";
import { useState, type ReactNode } from "react";
import Button from "st/components/Button";
import Combobox, {
  type ComboOption,
} from "st/components/Form/Combobox/Combobox";
import ComboboxData from "st/components/Form/ComboboxData";
import { useBreakpoint } from "st/components/Table/hook/tableHook";
import { GetApi } from "st/constants/api";
import { useToast } from "st/hooks/useToast";
import { useUserStore } from "st/store/user";
import { formatNumber } from "st/utils/parser";
import { cn, toJalali } from "st/utils/utils";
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
  phone?: string;
  proforma?: FollowUpProforma;
  owner?: ComboOption;
  onSaveOwner: (owner: ComboOption) => void;
  onSubmit: () => void;
};

/** جزئیات پیگیری + انتخاب مسئول پرونده (اعضای میزکار) */
const DetailStep = ({
  dueAt,
  phone,
  proforma,
  owner,
  onSaveOwner,
  onSubmit,
}: Props) => {
  const workspaceId = useUserStore((s) => s.user?.activeWorkspace?.id);
  const [selectedOwner, setSelectedOwner] = useState<ComboOption | null>(null);
  const canSaveOwner = !!selectedOwner && selectedOwner.id !== owner?.id;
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
      </div>

      {workspaceId && (
        <div className="bg-surface-default rounded-12r p-16x gap-12x flex flex-col">
          {owner && (
            <p className="body-base text-font-neutral">
              مسئول فعلی پرونده: {owner.label}
            </p>
          )}
          <div className="gap-12x flex flex-col md:flex-row md:items-end">
            <ComboboxData
              url={GetApi.workspaceMembers.url(workspaceId)}
              queryKey={GetApi.workspaceMembers.key(workspaceId)}
              datakey="data"
              id="userId"
              label="fullName"
              params={{
                joined: true,
              }}
            >
              <Combobox
                label="انتخاب مسئول پیگیری"
                value={selectedOwner}
                onChange={setSelectedOwner}
                state={selectedOwner ? "withValue" : "default"}
                placeholder="مسئول پیگیری را انتخاب کنید"
                className="min-w-0 md:flex-1"
                canSearch
                portal
              />
            </ComboboxData>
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
      )}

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
        <Button onPress={onSubmit}>ثبت نتیجه پیگیری</Button>
      </div>
    </div>
  );
};

export default DetailStep;
