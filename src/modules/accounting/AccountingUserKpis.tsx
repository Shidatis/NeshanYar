import KpiCard from "@/components/KpiCard";
import {
  normalizeMember,
  unwrapArray,
  type WorkspaceMember,
} from "@/modules/dashboard/workspace/workspace.types";
import { GetApi } from "st/constants/api";
import { useApiQuery } from "st/hooks/useApi";

const metrics = [
  { role: null, title: "همه کارکنان" },
  { role: "manager", title: "مدیران" },
  { role: "salesperson", title: "فروشنده‌ها" },
  { role: "accountant", title: "حسابدارها" },
];

export default function AccountingUserKpis() {
  const { data } = useApiQuery<unknown>({
    url: GetApi.customers.url,
    queryKey: GetApi.customers.key,
  });
  const employees = unwrapArray<WorkspaceMember>(data, [
    "members",
    "items",
  ]).filter((member) => {
    const { userId, status } = normalizeMember(member);
    return userId && status !== "pending" && status !== "rejected";
  });

  return (
    <div className="gap-12x grid grid-cols-2 lg:grid-cols-4">
      {metrics.map(({ title, role }) => (
        <KpiCard
          key={title}
          title={title}
          valueText={
            data
              ? String(
                  role
                    ? employees.filter((member) => member.role === role).length
                    : employees.length,
                )
              : "—"
          }
          color="white"
          variant="outlined"
        />
      ))}
    </div>
  );
}
