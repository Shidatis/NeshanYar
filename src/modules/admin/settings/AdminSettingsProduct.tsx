import RField from "st/components/Form/RField";
import Toggle from "st/components/Form/Toggle";
import AdminSettingsSection from "./AdminSettingsSection";

const PRODUCT_FEATURES = [
  {
    name: "customersFeatureEnabled",
    label: "مدیریت مشتریان",
    description: "ثبت، دسته‌بندی و مدیریت اطلاعات مشتریان.",
  },
  {
    name: "opportunitiesFeatureEnabled",
    label: "فرصت‌های فروش",
    description: "مدیریت قیف فروش و پیگیری فرصت‌ها.",
  },
  {
    name: "projectsFeatureEnabled",
    label: "پروژه‌ها",
    description: "طراحی، ساخت، نصب و تحویل پروژه‌ها.",
  },
  {
    name: "smsCampaignsFeatureEnabled",
    label: "کمپین‌های پیامکی",
    description: "مدیریت ارسال پیامک‌های تبلیغاتی.",
  },
  {
    name: "advancedReportsFeatureEnabled",
    label: "گزارش‌های پیشرفته",
    description: "گزارش‌های تحلیلی و عملکرد کسب‌وکار.",
  },
  {
    name: "workspaceBoardFeatureEnabled",
    label: "افزودن میزکار",
    description: "افزودن و مدیریت میزکار و کاربران به میزکار.",
  },
] as const;

const AdminSettingsProduct = () => (
  <div className="min-w-0 flex-1">
    <AdminSettingsSection
      title="قابلیت‌های نرم‌افزار"
      description="کنترل و مدیریت فعال بودن قابلیت‌های نرم‌افزار در محصول"
    >
      <div className="gap-24x flex flex-col sm:col-span-2">
        {PRODUCT_FEATURES.map((feature) => (
          <RField
            key={feature.name}
            name={feature.name}
            label={<span className="heading-b6">{feature.label}</span>}
            description={feature.description}
            descriptionClassName="body-base!"
            Component={Toggle}
          />
        ))}
      </div>
    </AdminSettingsSection>
  </div>
);

export default AdminSettingsProduct;
