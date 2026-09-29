"use client";

import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { IconBillList } from "icons";
import Button from "st/components/Button";
import Combobox, { ComboOption } from "st/components/Form/Combobox/Combobox";
import RField from "st/components/Form/RField";
import RForm from "st/components/Form/RForm";
import TextAreaInput from "st/components/Form/TextAreaInput";
import TextInput from "st/components/Form/TextInput";
import DetailCard, {
  DetailField,
} from "@/modules/dashboard/components/DetailCard";

export type CustomerGeneralInfo = {
  customerName: string;
  customerType: ComboOption | null;
  phone: string;
  registeredAt: string;
  job: string;
  acquaintanceMethod: ComboOption | null;
  address: string;
  email: string;
  ceo: string;
  accountManager: ComboOption | null;
  lastInteraction: string;
};

const CUSTOMER_TYPE_OPTIONS: ComboOption[] = [
  { id: "real", label: "حقیقی" },
  { id: "legal", label: "حقوقی" },
];

const ACQUAINTANCE_OPTIONS: ComboOption[] = [
  { id: "google", label: "گوگل" },
  { id: "referral", label: "معرفی" },
  { id: "instagram", label: "اینستاگرام" },
];

const ACCOUNT_MANAGER_OPTIONS: ComboOption[] = [
  { id: "1", label: "احمد احمدی ( پشتیبانی )" },
  { id: "2", label: "علی رضایی" },
];

const MOCK_CUSTOMER: CustomerGeneralInfo = {
  customerName: "محمد رضایی",
  customerType: CUSTOMER_TYPE_OPTIONS[0],
  phone: "09112345678",
  registeredAt: "۱۴۰۵/۰۶/۲۹",
  job: "قصابی",
  acquaintanceMethod: ACQUAINTANCE_OPTIONS[0],
  address: "تهران، خیابان ولیعصر، برج آریا، طبقه ۸",
  email: "info@arya-steel.com",
  ceo: "علی محمدی",
  accountManager: ACCOUNT_MANAGER_OPTIONS[0],
  lastInteraction: "۱۴۰۵/۰۶/۲۰ - نصب تابلو (تابلوسردر فروشگاه آریا)",
};

function comboLabel(value: unknown) {
  if (value && typeof value === "object" && "label" in value) {
    return String((value as ComboOption).label);
  }
  return value == null || value === "" ? "—" : String(value);
}

const CustomerGeneralInfoCard = () => {
  const [isEditing, setIsEditing] = useState(false);
  const [customer, setCustomer] = useState(MOCK_CUSTOMER);
  const methods = useForm<CustomerGeneralInfo>({
    defaultValues: MOCK_CUSTOMER,
  });

  const fields: DetailField<CustomerGeneralInfo>[] = [
    {
      field: "customerName",
      label: "نام مشتری",
      renderField: () => (
        <RField name="customerName" label="نام مشتری" Component={TextInput} />
      ),
    },
    {
      field: "customerType",
      label: "نوع مشتری",
      render: ({ value }) => comboLabel(value),
      renderField: () => (
        <RField
          name="customerType"
          label="نوع مشتری"
          Component={Combobox}
          items={CUSTOMER_TYPE_OPTIONS}
        />
      ),
    },
    {
      field: "phone",
      label: "شماره تماس",
      renderField: () => (
        <RField
          name="phone"
          label="شماره تماس"
          Component={TextInput}
          number
          hasSeparator={false}
          maxLength={11}
        />
      ),
    },
    {
      field: "registeredAt",
      label: "تاریخ ثبت‌",
      editable: false,
    },
    {
      field: "job",
      label: "شغل",
      renderField: () => (
        <RField name="job" label="شغل" Component={TextInput} />
      ),
    },
    {
      field: "acquaintanceMethod",
      label: "نحوه آشنایی",
      render: ({ value }) => comboLabel(value),
      renderField: () => (
        <RField
          name="acquaintanceMethod"
          label="نحوه آشنایی"
          Component={Combobox}
          items={ACQUAINTANCE_OPTIONS}
        />
      ),
    },
    {
      field: "address",
      label: "آدرس دفتر مرکزی / کارخانه",
      renderField: () => (
        <RField
          name="address"
          label="آدرس دفتر مرکزی / کارخانه"
          Component={TextAreaInput}
        />
      ),
    },
    {
      field: "email",
      label: "پست الکترونیک رسمی",
      renderField: () => (
        <RField name="email" label="پست الکترونیک رسمی" Component={TextInput} />
      ),
    },
    {
      field: "ceo",
      label: "مدیرعامل",
      renderField: () => (
        <RField name="ceo" label="مدیرعامل" Component={TextInput} />
      ),
    },
    {
      field: "accountManager",
      label: "مسئول پرونده مشتری",
      render: ({ value }) => comboLabel(value),
      renderField: () => (
        <RField
          name="accountManager"
          label="مسئول پرونده مشتری"
          Component={Combobox}
          items={ACCOUNT_MANAGER_OPTIONS}
        />
      ),
    },
    {
      field: "lastInteraction",
      label: "آخرین تعامل",
      cols: 2,
      editable: false,
    },
  ];

  const startEdit = () => {
    methods.reset(customer);
    queueMicrotask(() => setIsEditing(true));
  };

  const cancelEdit = () => {
    methods.reset(customer);
    setIsEditing(false);
  };

  const handleSave = (data: CustomerGeneralInfo) => {
    setCustomer(data);
    setIsEditing(false);
  };

  const dd = useMemo(() => methods.watch(), [methods]);

  return (
    <RForm methods={methods} onSubmit={handleSave} className="w-full">
      <DetailCard
        title="اطلاعات عمومی"
        icon={<IconBillList />}
        data={isEditing ? dd : customer}
        fields={fields}
        isEditing={isEditing}
        viewFooter={
          <div className="gap-8x flex flex-wrap items-center justify-between">
            <Button
              type="button"
              color="secondary"
              variant="outlined"
              onPress={startEdit}
            >
              ویرایش اطلاعات مشتری
            </Button>
            <div className="gap-8x flex flex-wrap items-center">
              <Button type="button" color="ghost">
                تماس با مشتری
              </Button>
              <Button type="button" color="ghost">
                ارسال پیامک
              </Button>
            </div>
          </div>
        }
        editFooter={
          <div className="gap-8x flex flex-wrap items-center justify-between">
            <Button type="button" color="ghost" onPress={cancelEdit}>
              لغو ویرایش
            </Button>
            <Button type="submit">ذخیره تغییرات</Button>
          </div>
        }
      />
    </RForm>
  );
};

export default CustomerGeneralInfoCard;
