"use client";

import EmptyCard from "@/components/EmptyCard";
import SmsSectionHeader from "@/modules/dashboard/sms-panel/SmsSectionHeader";

/** لیست کمپین‌های ادمین — فعلاً بدون API و خالی */
const AdminSmsCampaigns = () => (
  <section className="border-border-subtle rounded-12r p-16x md:p-24x gap-24x flex min-w-0 flex-col md:border">
    <SmsSectionHeader
      title="کمپین‌های شما"
      description="وضعیت ارسال‌ها و نتیجه هر کمپین را پیگیری کنید."
    />
    <EmptyCard
      title="هنوز کمپینی اجرا نشده است"
      description="با ایجاد اولین کمپین، می‌توانید پیام‌های هدفمند خود را برای کاربران ارسال کنید و وضعیت اجرا و نتایج هر کمپین را در این بخش پیگیری کنید."
      className="border-0 p-0"
    />
  </section>
);

export default AdminSmsCampaigns;
