"use client";

import AdminContactUsFilters from "@/modules/admin/contact-us/AdminContactUsFilters";
import AdminContactUsKpis from "@/modules/admin/contact-us/AdminContactUsKpis";
import AdminContactUsList from "@/modules/admin/contact-us/AdminContactUsList";
import { IconCallChatRounded } from "icons";
import { ListContainer } from "st/components/ListContainer";
import { GetApi } from "st/constants/api";

const page = () => {
  return (
    <ListContainer
      url={GetApi.adminContactUs.url}
      queryKey={GetApi.adminContactUs.key}
      urlFilterKeys={["search", "subject", "isRead", "sort"]}
    >
      <div className="p-16x gap-16x grid">
        <div className="gap-8x flex flex-col">
          <div className="gap-8x flex items-center">
            <IconCallChatRounded />
            <span className="heading-b5">درخواست‌های تماس با ما</span>
          </div>
          <p className="body-base">
            بررسی و مشاهده درخواست‌های ثبت‌شده از صفحه تماس با ما
          </p>
        </div>
        <AdminContactUsKpis />
        <AdminContactUsFilters />
        <AdminContactUsList />
      </div>
    </ListContainer>
  );
};

export default page;
