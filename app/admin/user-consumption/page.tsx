import AdminUserConsumption from "@/modules/admin/user-consumption/AdminUserConsumption";
import AdminUserConsumptionMockList from "@/modules/admin/user-consumption/AdminUserConsumptionMockList";
import type { Metadata } from "next";
import { AllTab } from "st/constants/tabular";

export const metadata: Metadata = {
  title: AllTab.adminUserConsumption.label,
};

const page = () => {
  return (
    <AdminUserConsumptionMockList>
      <AdminUserConsumption />
    </AdminUserConsumptionMockList>
  );
};

export default page;
