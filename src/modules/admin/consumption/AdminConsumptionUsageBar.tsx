import { cn } from "st/utils/utils";
import {
  EMPTY_VALUE,
  formatAsciiNumber,
  formatQuotaLabel,
  type AdminConsumptionStatus,
} from "./consumption.types";

const BAR_COLOR: Record<AdminConsumptionStatus, string> = {
  normal: "bg-primary-500",
  nearLimit: "bg-warning-500",
  exhausted: "bg-error-500",
};

type Props = {
  usedTokens?: number | null;
  monthlyQuota?: number | null;
  status?: AdminConsumptionStatus | null;
};

const numberOrDash = (value?: number | null, quota = false) => {
  if (value == null || Number.isNaN(value)) return EMPTY_VALUE;
  return quota ? formatQuotaLabel(value) : formatAsciiNumber(value);
};

const AdminConsumptionUsageBar = ({
  usedTokens,
  monthlyQuota,
  status,
}: Props) => {
  const hasQuota = monthlyQuota != null && monthlyQuota > 0;
  const percent = hasQuota
    ? Math.min(100, Math.round(((usedTokens ?? 0) / monthlyQuota) * 100))
    : 0;

  return (
    <div className="gap-8x flex w-full min-w-0 flex-col">
      <div className="flex w-full items-center justify-between gap-8x">
        <span className="body-base text-font-default shrink-0">
          {numberOrDash(usedTokens)}
        </span>
        <span className="body-base text-font-default shrink-0">
          {numberOrDash(monthlyQuota, true)}
        </span>
      </div>
      {hasQuota && status ? (
        <div
          className="bg-neutral-100 flex h-10x w-full items-stretch justify-start overflow-hidden rounded-full"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent}
          aria-label="مصرف سهمیه ماهانه"
        >
          <div
            className={cn("h-full shrink-0 rounded-full", BAR_COLOR[status])}
            style={{ width: `${percent}%` }}
          />
        </div>
      ) : null}
    </div>
  );
};

export default AdminConsumptionUsageBar;
