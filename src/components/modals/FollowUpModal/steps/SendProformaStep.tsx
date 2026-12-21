import type { SalesOpStage } from "@/modules/dashboard/opportunity/opportunity.types";
import Button from "st/components/Button";
import type { ComboOption } from "st/components/Form/Combobox/Combobox";
import CustomDatePicker from "st/components/Form/DatePicker/CustomDatePicker";
import { cn } from "st/utils/utils";
import FollowUpOwnerField from "../FollowUpOwnerField";
import { StageBadge, StepFooter } from "../FollowUpModalParts";
import { usePlanAccess } from "@/modules/dashboard/subscription/usePlanAccess";

const choiceClassName = (isSelected: boolean) =>
  cn(
    "rounded-12r focus-ring cursor-pointer border transition-colors",
    isSelected
      ? "border-border-brand bg-surface-brandSubtle"
      : "border-border-subtle bg-surface-default hover:border-border-strong",
  );

type Props = {
  stage?: SalesOpStage;
  phone?: string;
  owner?: ComboOption;
  onChangeOwner: (owner: ComboOption | null) => void;
  dueAt?: string;
  onChangeDueAt: (dueAt?: string) => void;
  onChangePhone: () => void;
  onShare: () => void;
  onSend: () => void;
  onBack: () => void;
  isSubmitting: boolean;
};

/** انتخاب پیام‌رسان یا پیامک برای ارسال پیش‌فاکتور */
const SendProformaStep = ({
  stage,
  phone,
  owner,
  onChangeOwner,
  dueAt,
  onChangeDueAt,
  onChangePhone,
  onShare,
  onSend,
  onBack,
  isSubmitting,
}: Props) => {
  const { canOperate } = usePlanAccess();
  const canWriteCrm = canOperate("crm");
  return (
  <div className="gap-24x flex flex-col">
    <StageBadge stage={stage} />
    <FollowUpOwnerField owner={owner} onChange={onChangeOwner} />
    <CustomDatePicker
      label="تاریخ و ساعت پیگیری بعدی"
      placeholder="تاریخ و ساعت را انتخاب کنید"
      value={dueAt}
      onChange={onChangeDueAt}
      withTime
      isDisabled={isSubmitting}
    />

    <div className="gap-12x flex flex-col">
      <p className="heading-b6 text-font-default">اشتراک‌گذاری پیش‌فاکتور</p>
      <Button
        color="primary"
        variant="outlined"
        className="w-full"
        onPress={onShare}
        isPending={isSubmitting}
        planLocked={!canWriteCrm} planFeature="crm"
      >
        اشتراک‌گذاری در شبکه‌های اجتماعی
      </Button>
    </div>

    <div className="gap-12x flex flex-col">
      <p className="heading-b6 text-font-default">ارسال از طریق پیامک</p>
      <div
        className={cn(
          choiceClassName(false),
          "p-16x gap-8x flex cursor-default flex-col text-start",
        )}
      >
        <span className="heading-b6 text-font-default">
          شماره تماس ذخیره شده
        </span>
        {phone && <span className="body-base text-font-neutral">{phone}</span>}
      </div>
      <Button color="ghost" className="w-full" onPress={onChangePhone}>
        تغییر شماره تماس
      </Button>
    </div>

    <StepFooter onBack={onBack}>
      <Button
        className="w-full"
        onPress={onSend}
        isPending={isSubmitting}
        planLocked={!canWriteCrm} planFeature="crm"
      >
        ارسال پیش‌فاکتور
      </Button>
    </StepFooter>
  </div>
  );
};

export default SendProformaStep;
