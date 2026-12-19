import AdminSmsMessagesFilters from "@/modules/admin/sms-messages/AdminSmsMessagesFilters";
import AdminSmsMessagesKpis from "@/modules/admin/sms-messages/AdminSmsMessagesKpis";
import AdminSmsMessagesList from "@/modules/admin/sms-messages/AdminSmsMessagesList";
import { IconLetter } from "icons";
import type { Metadata } from "next";
import { ListContainer } from "st/components/ListContainer";
import { GetApi } from "st/constants/api";
import { AllTab } from "st/constants/tabular";

export const metadata: Metadata = {
  title: AllTab.adminSmsMessages.label,
};

const page = () => {
  return (
    <ListContainer
      url={GetApi.adminSmsMessages.url}
      queryKey={GetApi.adminSmsMessages.key}
      defaultPageSize={10}
      defaultFilters={{ sort: "newest" }}
      urlFilterKeys={["search", "status", "sort"]}
    >
      <div className="p-16x gap-16x grid">
        <div className="gap-8x flex flex-col">
          <div className="gap-8x flex items-center">
            <IconLetter />
            <span className="heading-b5">مدیریت پیام‌ها</span>
          </div>
          <p className="body-base">
            مشاهده، بررسی و مدیریت پیام‌هایی که تابلوسازان برای مشتریان خود
            درخواست ارسال داده‌اند
          </p>
        </div>
        <AdminSmsMessagesKpis />
        <AdminSmsMessagesFilters />
        <AdminSmsMessagesList />
      </div>
    </ListContainer>
  );
};

export default page;
