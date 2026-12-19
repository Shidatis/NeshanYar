import type { SalesOpStage } from "@/modules/dashboard/opportunity/opportunity.types";
import { IconAdd } from "icons";
import Button from "st/components/Button";
import { formatNumber } from "st/utils/parser";
import { cn, toJalali } from "st/utils/utils";
import { StageBadge, StepFooter } from "../FollowUpModalParts";
import ProformaStatusBadge from "@/modules/dashboard/performaInvoices/ProformaStatusBadge";
import type { FollowUpProforma } from "../followUpModal.types";
import { usePlanAccess } from "@/modules/dashboard/subscription/usePlanAccess";

const MetaDot = () => (
  <span aria-hidden className="bg-primary-500 size-1.5 rounded-full" />
);

type Props = {
  stage?: SalesOpStage;
  proformas: FollowUpProforma[];
  onView: (proformaId: string) => void;
  onSend: (proformaId: string) => void;
  onCreate: () => void;
  onBack: () => void;
};

/** ارسال نسخه نهایی پیش‌فاکتور: لیست پیش‌فاکتورهای فرصت */
const ProformaListStep = ({
  stage,
  proformas,
  onView,
  onSend,
  onCreate,
  onBack,
}: Props) => {
  const { canOperate } = usePlanAccess();
  const canWriteCrm = canOperate("crm");
  return (
  <div className="gap-24x flex flex-col">
    <StageBadge stage={stage} />

    <div className="gap-12x flex flex-col">
      <p className="body-base text-font-neutral">پیش‌فاکتورهای این فرصت</p>
      {proformas.length ? (
        proformas.map((proforma) => (
          <div
            key={proforma.id}
            className={cn(
              "rounded-12r p-16x gap-16x flex flex-col border",
              proforma.isFinal
                ? "border-border-brand bg-surface-brandSubtle"
                : "border-border-subtle",
            )}
          >
            <div className="gap-8x flex items-start justify-between">
              <div className="gap-8x flex min-w-0 flex-col">
                <p className="heading-b6 text-font-default">
                  پیش‌فاکتور <span dir="ltr">{proforma.codeLabel}</span>
                </p>
                <p className="body-base text-font-neutral truncate">
                  {proforma.title}
                </p>
                <div className="gap-8x body-xs text-font-neutral flex flex-col-reverse items-start md:flex-row md:flex-wrap md:items-center">
                  <span>{formatNumber(proforma.amountToman)} تومان</span>
                  <MetaDot />
                  <span>ایجاد شده: {toJalali(proforma.createdAt)}</span>
                  <MetaDot />
                  <span>معتبر تا {toJalali(proforma.validUntil)}</span>
                </div>
              </div>
              <ProformaStatusBadge
                status={proforma.status}
                label={proforma.statusLabel}
              />
            </div>
            <div className="gap-8x flex flex-col-reverse md:flex-row md:justify-end">
              <Button
                variant="outlined"
                color="ghost"
                size="md"
                className="w-full md:w-auto"
                onPress={() => onView(proforma.id)}
              >
                مشاهده
              </Button>
              <Button
                size="md"
                className="w-full md:w-auto"
                onPress={() => onSend(proforma.id)}
                planLocked={!canWriteCrm} planFeature="crm"
              >
                ارسال پیش‌فاکتور
              </Button>
            </div>
          </div>
        ))
      ) : (
        <p className="body-base text-font-neutral">
          هنوز پیش‌فاکتوری برای این فرصت ثبت نشده است.
        </p>
      )}
    </div>

    <div className="gap-12x flex flex-col">
      <p className="body-base text-font-default">
        اگر مبلغ یا جزئیات تغییر کرده، نسخه جدیدی از پیش‌فاکتور ایجاد کنید.
      </p>
      <Button
        variant="outlined"
        color="primary"
        className="w-full"
        iconLeft={<IconAdd className="shrink-0" />}
        onPress={onCreate}
        planLocked={!canWriteCrm} planFeature="crm"
      >
        ایجاد پیش‌فاکتور جدید
      </Button>
    </div>

    <StepFooter onBack={onBack} />
  </div>
  );
};

export default ProformaListStep;
