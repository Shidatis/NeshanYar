"use client";

import { PLAN_CODES } from "@/constants/constants";
import { useFieldArray, useFormContext } from "react-hook-form";
import ComboboxById from "st/components/Form/Combobox/ComboboxById";
import CustomDatePicker from "st/components/Form/DatePicker/CustomDatePicker";
import RField from "st/components/Form/RField";
import TextInput from "st/components/Form/TextInput";
import LoadingSpinner from "st/components/LoadingSpinner";
import AdminSettingsSection from "./AdminSettingsSection";
import type { AdminSettingsLimitValues } from "./adminSettings.types";

const DURATION_MONTHS = [
  { id: 1, label: "1 ماهه" },
  { id: 3, label: "3 ماهه" },
  { id: 6, label: "6 ماهه" },
  { id: 12, label: "12 ماهه" },
];

const QUOTA_FIELDS = [
  ...PLAN_CODES.map((plan) => ({
    name: `aiDesignQuota.${plan.id}` as const,
    label: `سهمیه طراحی پلن ${plan.label}`,
  })),
  { name: "aiDesignQuota.trial" as const, label: "سهمیه طراحی تریال" },
];

const tomanLeft = (
  <span className="body-base text-font-neutral shrink-0">تومان</span>
);

type AdminSettingsLimitsProps = {
  isLoading: boolean;
};

const AdminSettingsLimits = ({ isLoading }: AdminSettingsLimitsProps) => {
  const { control } = useFormContext<AdminSettingsLimitValues>();
  const { fields } = useFieldArray({
    control,
    name: "subscriptionDurationOffers",
  });

  if (isLoading) {
    return (
      <div className="min-w-0 flex-1">
        <LoadingSpinner fullPage={false} className="min-h-40" />
      </div>
    );
  }

  return (
    <div className="gap-16x flex min-w-0 flex-1 flex-col">
      <AdminSettingsSection
        title="محدودیت‌های محاسبه و هوش مصنوعی"
        description="سقف محاسبه قیمت بدون مدرک، سهمیه طراحی و توکن گفتگو."
      >
        <RField
          name="priceCalculateDocumentFreeLimit"
          label="سقف محاسبه قیمت بدون مدرک"
          Component={TextInput}
          number
        />
        <RField
          name="aiChatTokenQuota"
          label="سهمیه توکن گفتگو"
          Component={TextInput}
          number
          hasSeparator
        />
        {QUOTA_FIELDS.map((field) => (
          <RField
            key={field.name}
            name={field.name}
            label={field.label}
            Component={TextInput}
            number
          />
        ))}
        <RField
          name="trialDays"
          label="مدت تریال رایگان (روز)"
          Component={TextInput}
          number
        />
      </AdminSettingsSection>

      <AdminSettingsSection
        title="قیمت طرح‌ها"
        description="قیمت طرح ابتدایی، متوسط و پیشرفته به تومان."
      >
        <RField
          name="designPlanPrices.beginner"
          label="قیمت طرح ابتدایی"
          Component={TextInput}
          number
          hasSeparator
          Left={tomanLeft}
        />
        <RField
          name="designPlanPrices.medium"
          label="قیمت طرح متوسط"
          Component={TextInput}
          number
          hasSeparator
          Left={tomanLeft}
        />
        <RField
          name="designPlanPrices.advanced"
          label="قیمت طرح پیشرفته"
          Component={TextInput}
          number
          hasSeparator
          Left={tomanLeft}
        />
      </AdminSettingsSection>

      <AdminSettingsSection
        title="قیمت ماهانه اشتراک"
        description="قیمت ماهانه فعلی پلن‌های پولی برای ثبت‌نام‌های جدید."
      >
        <RField
          name="subscriptionPlanPrices.basic"
          label="قیمت ماهانه پلن پایه"
          Component={TextInput}
          number
          hasSeparator
          Left={tomanLeft}
        />
        <RField
          name="subscriptionPlanPrices.advanced"
          label="قیمت ماهانه پلن پیشرفته"
          Component={TextInput}
          number
          hasSeparator
          Left={tomanLeft}
        />
        <RField
          name="subscriptionPlanPrices.professional"
          label="قیمت ماهانه پلن حرفه‌ای"
          Component={TextInput}
          number
          hasSeparator
          Left={tomanLeft}
        />
      </AdminSettingsSection>

      <AdminSettingsSection
        title="قیمت قدیم اشتراک"
        description="قیمت ماهانه قدیم برای کاربرانی که قبل از تغییر ثبت‌نام کرده‌اند، تا پایان بازه."
      >
        <RField
          name="legacySubscriptionPlanPrices.basic"
          label="قیمت قدیم پلن پایه"
          Component={TextInput}
          number
          hasSeparator
          Left={tomanLeft}
        />
        <RField
          name="legacySubscriptionPlanPrices.advanced"
          label="قیمت قدیم پلن پیشرفته"
          Component={TextInput}
          number
          hasSeparator
          Left={tomanLeft}
        />
        <RField
          name="legacySubscriptionPlanPrices.professional"
          label="قیمت قدیم پلن حرفه‌ای"
          Component={TextInput}
          number
          hasSeparator
          Left={tomanLeft}
        />
        <RField
          name="legacySubscriptionRegisteredBefore"
          label="اعمال قیمت قدیم برای ثبت‌نام قبل از"
          Component={CustomDatePicker}
          withTime
          placeholder="تاریخ و ساعت را انتخاب کنید"
        />
        <RField
          name="legacySubscriptionPriceUntil"
          label="پایان بازه قیمت قدیم"
          Component={CustomDatePicker}
          withTime
          placeholder="تاریخ و ساعت را انتخاب کنید"
        />
      </AdminSettingsSection>

      <AdminSettingsSection
        title="پیشنهاد مدت اشتراک"
        description="تخفیف و روز جایزه هر مدت اشتراک."
      >
        <div className="gap-16x flex flex-col sm:col-span-2">
          {fields.map((field, index) => (
            <div
              key={field.id}
              className="gap-16x grid grid-cols-1 sm:grid-cols-3"
            >
              <RField
                name={`subscriptionDurationOffers.${index}.months`}
                label="مدت"
                Component={ComboboxById}
                items={DURATION_MONTHS}
                placeholder="انتخاب مدت"
                hasClear={false}
              />
              <RField
                name={`subscriptionDurationOffers.${index}.discountPercent`}
                label="درصد تخفیف"
                Component={TextInput}
                number
              />
              <RField
                name={`subscriptionDurationOffers.${index}.bonusDays`}
                label="روز جایزه"
                Component={TextInput}
                number
              />
            </div>
          ))}
        </div>
      </AdminSettingsSection>

      <AdminSettingsSection
        title="نستینگ"
        description="آدرس سرور نستینگ برای ارسال SVG."
      >
        <div className="sm:col-span-2">
          <RField
            name="nestingUploadSvgUrl"
            label="آدرس سرور نستینگ"
            Component={TextInput}
            placeholder="http://2.179.186.158:8000/upload-svg"
          />
        </div>
      </AdminSettingsSection>
    </div>
  );
};

export default AdminSettingsLimits;
