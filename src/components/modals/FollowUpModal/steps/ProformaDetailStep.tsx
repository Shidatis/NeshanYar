import type { SalesOpStage } from "@/modules/dashboard/opportunity/opportunity.types";
import type { ReactNode } from "react";
import Button from "st/components/Button";
import { formatNumber } from "st/utils/parser";
import { toJalali } from "st/utils/utils";
import { StepFooter } from "../FollowUpModalParts";
import { STAGE_LABELS } from "../followUpModal.constants";
import type { FollowUpProforma } from "../followUpModal.types";
import { usePlanAccess } from "@/modules/dashboard/subscription/usePlanAccess";

const toman = (value: number) => `${formatNumber(value)} تومان`;

const Field = ({ label, value }: { label: string; value: ReactNode }) => (
  <div className="gap-4x flex min-w-0 flex-col">
    <span className="body-base text-font-default">{label}</span>
    <span className="body-base text-font-brand">{value}</span>
  </div>
);

type Props = {
  proforma: FollowUpProforma;
  opportunityTitle: string;
  stage?: SalesOpStage;
  onEdit: () => void;
  onBack: () => void;
};

/** جزئیات پیش‌فاکتور */
const ProformaDetailStep = ({
  proforma,
  opportunityTitle,
  stage,
  onEdit,
  onBack,
}: Props) => {
  const { canOperate } = usePlanAccess();
  const canWriteCrm = canOperate("crm");
  return (
  <div className="gap-24x flex flex-col">
    <div className="border-border-subtle rounded-12r p-12x gap-12x md:p-16x md:gap-16x flex flex-col border">
      <div className="border-border-subtle pb-12x md:pb-16x gap-8x flex items-start justify-between border-b border-dashed">
        <div className="gap-4x flex flex-col">
          <p className="heading-b6 text-font-default">
            پیش‌فاکتور <span dir="ltr">{proforma.codeLabel}</span>
          </p>
          <p className="body-xs text-font-brand">{proforma.title}</p>
        </div>
        <div className="gap-4x flex flex-col items-end">
          <p className="heading-b6 text-font-default">
            {toman(proforma.amountToman)}
          </p>
          <p className="body-xs text-font-brand">مبلغ کل</p>
        </div>
      </div>
      <div className="gap-12x md:gap-16x grid grid-cols-2">
        <Field label="مشتری" value={proforma.customerName} />
        <Field label="پروژه" value={opportunityTitle} />
        <Field label="تاریخ ایجاد" value={toJalali(proforma.createdAt)} />
        <Field
          label="تاریخ انقضا فاکتور"
          value={toJalali(proforma.validUntil)}
        />
        {stage && <Field label="مرحله" value={STAGE_LABELS[stage]} />}
        <Field label="وضعیت" value={proforma.statusLabel} />
      </div>
    </div>

    <StepFooter onBack={onBack}>
      <Button
        className="w-full"
        onPress={onEdit}
        planLocked={!canWriteCrm} planFeature="crm"
      >
        ویرایش پیش‌فاکتور
      </Button>
    </StepFooter>
  </div>
  );
};

export default ProformaDetailStep;
