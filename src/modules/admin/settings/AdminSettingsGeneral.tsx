import FileInput from "st/components/Form/FileUpload/FileInput";
import RField from "st/components/Form/RField";
import TextAreaInput from "st/components/Form/TextAreaInput";
import TextInput from "st/components/Form/TextInput";
import AdminSettingsSection from "./AdminSettingsSection";

const AdminSettingsGeneral = () => (
  <div className="gap-16x flex min-w-0 flex-1 flex-col">
    <AdminSettingsSection
      title="هویت برند"
      description="اطلاعاتی که در وب‌سایت و ارتباطات رسمی نمایش داده می‌شوند."
    >
      <RField
        name="productNameFa"
        label="نام فارسی محصول"
        Component={TextInput}
        placeholder="تابلویار"
      />
      <RField
        name="productNameEn"
        label="نام انگلیسی محصول"
        Component={TextInput}
        placeholder="Tabloyar"
      />
      <div className="sm:col-span-2">
        <RField
          name="productDescription"
          label="توضیح کوتاه محصول"
          Component={TextAreaInput}
          placeholder="نرم‌افزار مدیریت مشتریان، فروش و پروژه‌های تابلوسازی"
          rows={4}
        />
      </div>
      <RField
        name="logo"
        label="لوگوی اصلی"
        Component={FileInput}
        buttonText="بارگذاری فایل"
        placeholder="با حداکثر حجم 2 مگابایت SVG یا PNG"
        restType="profile"
        slug="/upload/image"
        dividerAxis="vertical"
      />
      <RField
        name="favicon"
        label="فاوآیکون"
        Component={FileInput}
        buttonText="بارگذاری فایل"
        placeholder="فایل مورد نظر را بارگذاری کنید"
        restType="profile"
        slug="/upload/image"
        dividerAxis="vertical"
      />
    </AdminSettingsSection>

    <AdminSettingsSection
      title="اطلاعات تماس و شرکت"
      description="اطلاعات رسمی برای پشتیبانی، فاکتورها و صفحات سایت."
    >
      <RField
        name="supportPhone"
        label="شماره تماس پشتیبانی"
        Component={TextInput}
        placeholder="09112345678"
      />
      <RField
        name="companyPhone"
        label="شماره تماس شرکت"
        Component={TextInput}
        placeholder="02112345678"
      />
      <RField
        name="officialEmail"
        label="ایمیل رسمی"
        Component={TextInput}
        placeholder="Tabloyar@gmail.com"
      />
      <RField
        name="responseHours"
        label="ساعت پاسخگویی"
        Component={TextInput}
        placeholder="شنبه تا 5 شنبه - 9 الی 18"
      />
      <div className="sm:col-span-2">
        <RField
          name="companyAddress"
          label="آدرس شرکت"
          Component={TextInput}
          placeholder="قائمشهر، میدان ..."
        />
      </div>
    </AdminSettingsSection>
  </div>
);

export default AdminSettingsGeneral;
