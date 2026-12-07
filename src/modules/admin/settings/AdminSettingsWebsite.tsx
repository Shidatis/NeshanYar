import RField from "st/components/Form/RField";
import TextAreaInput from "st/components/Form/TextAreaInput";
import TextInput from "st/components/Form/TextInput";
import Toggle from "st/components/Form/Toggle";
import AdminSettingsSection from "./AdminSettingsSection";

const AdminSettingsWebsite = () => (
  <div className="min-w-0 flex-1">
    <AdminSettingsSection
      title="اطلاعات پایه سایت"
      description="عنوان و اطلاعات پیش‌فرض صفحات عمومی سایت"
    >
      <div className="gap-16x flex flex-col sm:col-span-2">
        <RField
          name="siteTitle"
          label="عنوان پیش‌فرض سایت"
          Component={TextInput}
          placeholder="تابلویار | نرم‌افزار مدیریت کسب‌وکار تابلوسازی"
        />
        <RField
          name="siteMetaDescription"
          label="توضیحات متا"
          Component={TextAreaInput}
          placeholder="با تابلویار مشتریان، فرصت‌های فروش، پروژه‌ها و امور کسب‌وکار تابلوسازی خود را مدیریت کنید."
          rows={5}
        />
        <RField
          name="maintenanceMode"
          label="حالت تعمیر و نگهداری"
          description="نمایش صفحه اطلاع‌رسانی هنگام به‌روزرسانی سایت."
          Component={Toggle}
        />
      </div>
    </AdminSettingsSection>
  </div>
);

export default AdminSettingsWebsite;
