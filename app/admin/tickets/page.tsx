"use client";
import AdminTicketFilters from "@/modules/admin/tickets/AdminTicketFilters";
import AdminTicketKpis from "@/modules/admin/tickets/AdminTicketKpis";
import AdminTicketList from "@/modules/admin/tickets/AdminTicketList";
import { IconDocuments } from "icons";
import React from "react";
import { ListContainer } from "st/components/ListContainer";
import { GetApi } from "st/constants/api";

const page = () => {
  return (
    <ListContainer url={GetApi.tickets.url} queryKey={GetApi.tickets.key}>
      <div className="p-16x gap-16x grid">
        <div className="gap-8x flex flex-col">
          <div className="gap-8x flex items-center">
            <IconDocuments />
            <span className="heading-b5">تیکت‌ها</span>
          </div>
          <p className="body-base">مشاهده، بررسی و مدیریت تیکت‌های کاربران</p>
        </div>
        <AdminTicketKpis />
        <AdminTicketFilters />
        <AdminTicketList />
      </div>
    </ListContainer>
  );
};

export default page;
