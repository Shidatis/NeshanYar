import DetailCard, {
  DetailField,
} from "@/modules/dashboard/components/DetailCard";
import type { AdminUserWorkspaceDetailData } from "@/modules/admin/users/details/userDetails.types";
import { IconBillList } from "icons";
import Button from "st/components/Button";
import { toJalali } from "st/utils/utils";
import Badge from "st/components/Badge";

type BusinessInfoView = {
  fullName: string;
  phone: string;
  workspaceName?: string;
  startsAt: string;
  endsAt: string;
  purchasedSubscriptionCount: string;
};

type Props = {
  workspace?: AdminUserWorkspaceDetailData;
};

const UserBusinessInfoCard = ({ workspace }: Props) => {
  const data: BusinessInfoView = {
    fullName: workspace?.fullName || "—",
    phone: workspace?.phone || "—",
    purchasedSubscriptionCount:
      `${String(workspace?.purchasedSubscriptionCount)} دوره` || "—",
    workspaceName: workspace.workspaceName || "—",
    startsAt: workspace?.startsAt ? toJalali(workspace.startsAt) : "—",
    endsAt: workspace?.endsAt ? toJalali(workspace.endsAt) : "—",
  };

  const fields: DetailField<BusinessInfoView>[] = [
    { field: "fullName", label: "نام مشتری" },
    { field: "phone", label: "شماره تماس" },
    { field: "workspaceName", label: "نام کسب و کار (میزکار)" },
    { field: "purchasedSubscriptionCount", label: "اشتراک‌های خریداری‌شده" },
    { field: "startsAt", label: "تاریخ شروع اشتراک" },
    { field: "endsAt", label: "تاریخ پایان اشتراک" },
  ];
  const headerExtra = (
    <div className="gap-8x flex flex-row items-center">
      <Badge size="sm" color={"neutral"}>
        {`نوع اشتراک:${workspace?.planTitle}`}
      </Badge>
      <Badge
        size="sm"
        color={
          workspace?.subscriptionStatus === "active" ? "success" : "warning"
        }
      >
        {workspace?.subscriptionStatus === "active" ? "فعال" : "منقضی شده"}
      </Badge>
    </div>
  );

  return (
    <DetailCard
      title="اطلاعات مشتری و کسب‌و‌کار"
      icon={<IconBillList />}
      data={data}
      fields={fields}
      headerExtra={headerExtra}
      viewFooter={
        <div className="gap-8x flex items-center justify-between">
          <Button type="button" color="ghost" variant="outlined">
            ویرایش اطلاعات
          </Button>
          <div className="gap-8x flex flex-row items-center">
            <Button type="button" color="ghost">
              ارسال پیامک
            </Button>
            <Button type="button" color="ghost">
              ارتباط با مشتری
            </Button>
          </div>
        </div>
      }
    />
  );
};

export default UserBusinessInfoCard;
