import { getRoleLabel } from "@/modules/dashboard/workspace/workspace.types";

type Props = {
  role?: string | null;
};

const UserUsageStatsCard = ({ role }: Props) => {
  const stats = [
    { label: "تعداد مشتریان ثبت شده", value: 12 },
    { label: "فرصت‌های فروش", value: 5 },
    { label: "پروژه‌ها", value: 3 },
    { label: "تعداد کاربران میزکار", value: 3 },
    { label: "نقش در میزکار", value: getRoleLabel(role) },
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
