import { IconAdd, IconChatLine, IconDocuments, IconDownload } from "icons";
import Button from "st/components/Button";
import AdminUserKpis from "./AdminUserKpis";
import AdminUserFilter from "./AdminUserFilter";
import AdminUserTable from "./AdminUserTable";

const AdminUsers = () => {
  return (
    <div className="gap-16x p-16x flex flex-col">
      <div className="gap-16x flex flex-col flex-wrap justify-between sm:flex-row sm:items-center">
        <div className="gap-8x flex flex-col">
          <div className="gap-8x flex items-center">
            <IconDocuments />
            <span className="heading-b5">کاربران</span>
          </div>
          <p className="body-base">مشاهده و مدیریت کاربران تابلویار</p>
        </div>
        <div className="gap-8x flex flex-col flex-wrap items-start sm:flex-row sm:items-center">
          <Button iconLeft={<IconDownload />} color="ghost">
            دانلود لیست مشتریان
          </Button>
          <Button iconLeft={<IconChatLine color="" />} variant="outlined">
            ارسال پیامک گروهی
          </Button>
          <Button iconLeft={<IconAdd />}>افزودن کاربر جدید</Button>
        </div>
      </div>
      <AdminUserKpis />
      <AdminUserFilter />
      <AdminUserTable />
    </div>
  );
};

export default AdminUsers;
