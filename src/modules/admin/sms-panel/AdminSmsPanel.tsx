"use client";

import { IconChatLine } from "icons";
import AdminSendSmsForm from "./AdminSendSmsForm";
import AdminSmsCampaigns from "./AdminSmsCampaigns";
import AdminSmsPanelStats from "./AdminSmsPanelStats";

const AdminSmsPanel = () => (
  <div className="gap-16x p-16x grid min-w-0">
    <div className="gap-8x flex flex-col">
      <div className="gap-8x flex items-center">
        <IconChatLine className="shrink-0" color="" />
        <h5 className="heading-b5">پنل پیامکی</h5>
      </div>
      <p className="body-base">
        ارسال هدفمند پیامک به کاربران و پیگیری نتیجه، در پنل مدیریت تابلویار.
      </p>
    </div>
    <AdminSmsPanelStats />
    <AdminSendSmsForm />
    <AdminSmsCampaigns />
  </div>
);

export default AdminSmsPanel;
