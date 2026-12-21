import type { AdminUserWorkspaceDetailData } from "@/modules/admin/users/details/userDetails.types";
import { getRoleLabel } from "@/modules/dashboard/workspace/workspace.types";
import { formatNumber } from "st/utils/parser";

type Props = {
  workspace?: AdminUserWorkspaceDetailData | null;
};

const formatCount = (value?: number | null) =>
  value == null ? "—" : formatNumber(value);

const UserUsageStatsCard = ({ workspace }: Props) => {
  const stats = [
    {
      label: "تعداد مشتریان ثبت شده",
      value: formatCount(workspace?.customerCount),
    },
    {
      label: "فرصت‌های فروش",
      value: formatCount(workspace?.salesOpportunityCount),
    },
    { label: "پروژه‌ها", value: formatCount(workspace?.projectCount) },
    {
      label: "تعداد کاربران میزکار",
      value: formatCount(workspace?.memberCount),
    },
    { label: "نقش در میزکار", value: getRoleLabel(workspace?.role) },
  ] as const;

  return (
    <div className="bg-surface-default rounded-12r border-border-subtle flex flex-col border">
      <div className="border-border-subtle p-16x border-b">
        <h6 className="heading-b6">نمای کلی استفاده</h6>
      </div>
      <div className="gap-16x p-16x flex flex-col">
        {stats.map((item) => (
          <div
            key={item.label}
            className="gap-8x flex items-center justify-between"
          >
            <span className="body-base text-font-neutral">{item.label}</span>
            <span className="heading-b6 text-font-neutral">{item.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default UserUsageStatsCard;
