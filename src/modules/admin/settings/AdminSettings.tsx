"use client";

import { IconSettings } from "icons";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import Button from "st/components/Button";
import RForm from "st/components/Form/RForm";
import { GetApi, SendApi } from "st/constants/api";
import { AllTab } from "st/constants/tabular";
import { useApiMutation, useApiQuery } from "st/hooks/useApi";
import AdminSettingsGeneral from "./AdminSettingsGeneral";
import AdminSettingsLimits from "./AdminSettingsLimits";
import AdminSettingsNav, {
  type AdminSettingsSectionId,
} from "./AdminSettingsNav";
import AdminSettingsProduct from "./AdminSettingsProduct";
import AdminSettingsWebsite from "./AdminSettingsWebsite";
import {
  EMPTY_LIMIT_VALUES,
  mapAdminSettingsToForm,
  mapFormToAdminSettingsPatch,
  type AdminSettingsDto,
  type AdminSettingsLimitValues,
  type UpdateAdminSettingsDto,
} from "./adminSettings.types";

type AdminSettingsValues = AdminSettingsLimitValues & {
  productNameFa: string;
  productNameEn: string;
  productDescription: string;
  logo: string | null;
  favicon: string | null;
  supportPhone: string;
  companyPhone: string;
  officialEmail: string;
  responseHours: string;
  companyAddress: string;
  siteTitle: string;
  siteMetaDescription: string;
  maintenanceMode: boolean;
  customersFeatureEnabled: boolean;
  opportunitiesFeatureEnabled: boolean;
  projectsFeatureEnabled: boolean;
  smsCampaignsFeatureEnabled: boolean;
  advancedReportsFeatureEnabled: boolean;
  workspaceBoardFeatureEnabled: boolean;
};

const DEFAULT_VALUES: AdminSettingsValues = {
  ...EMPTY_LIMIT_VALUES,
  productNameFa: "",
  productNameEn: "",
  productDescription: "",
  logo: null,
  favicon: null,
  supportPhone: "",
  companyPhone: "",
  officialEmail: "",
  responseHours: "",
  companyAddress: "",
  siteTitle: "",
  siteMetaDescription: "",
  maintenanceMode: false,
  customersFeatureEnabled: true,
  opportunitiesFeatureEnabled: true,
  projectsFeatureEnabled: true,
  smsCampaignsFeatureEnabled: true,
  advancedReportsFeatureEnabled: false,
  workspaceBoardFeatureEnabled: false,
};

const AdminSettings = () => {
  const [activeSection, setActiveSection] =
    useState<AdminSettingsSectionId>("general");
  const methods = useForm<AdminSettingsValues>({
    defaultValues: DEFAULT_VALUES,
  });

  const { data, isLoading } = useApiQuery<
    { data?: AdminSettingsDto } & Partial<AdminSettingsDto>
  >({
    url: GetApi.adminSettings.url,
    queryKey: GetApi.adminSettings.key,
  });

  const settings =
    data?.data ??
    (data?.priceCalculateDocumentFreeLimit != null
      ? (data as AdminSettingsDto)
      : undefined);

  useEffect(() => {
    if (!settings) return;
    methods.reset({
      ...methods.getValues(),
      ...mapAdminSettingsToForm(settings),
    });
  }, [methods, settings]);

  const { mutate: updateSettings, isPending } = useApiMutation<
    { data?: AdminSettingsDto },
    UpdateAdminSettingsDto
  >({
    url: SendApi.adminSettings,
    method: "PATCH",
    successMessage: "تنظیمات با موفقیت ذخیره شد",
    invalidateQueries: [GetApi.adminSettings.key],
  });

  const handleSubmit = (values: AdminSettingsValues) => {
    if (!settings) return;
    updateSettings(mapFormToAdminSettingsPatch(values));
  };

  return (
    <RForm
      methods={methods}
      onSubmit={handleSubmit}
      className="gap-16x p-16x text-font-default flex min-w-0 flex-col md:p-0"
    >
      <div className="gap-16x flex flex-col sm:flex-row sm:items-start sm:justify-between">
        <header className="gap-8x flex flex-col sm:order-first">
          <h1 className="heading-b5 gap-8x flex items-center">
            <IconSettings aria-hidden="true" />
            {AllTab.adminSettings.label}
          </h1>
          <p className="body-base">
            مدیریت تنظیمات عمومی، وب‌سایت و نرم‌افزار تابلویار
          </p>
        </header>
        <Button
          type="submit"
          className="order-first w-full sm:order-last sm:w-auto"
          isPending={isPending}
          isDisabled={isLoading || !settings}
        >
          ذخیره تنظیمات
        </Button>
      </div>
      <div className="gap-16x flex flex-col lg:flex-row lg:items-start">
        <AdminSettingsNav value={activeSection} onChange={setActiveSection} />
        {activeSection === "general" && <AdminSettingsGeneral />}
        {activeSection === "website" && <AdminSettingsWebsite />}
        {activeSection === "product" && <AdminSettingsProduct />}
        {activeSection === "limits" && (
          <AdminSettingsLimits isLoading={isLoading} />
        )}
      </div>
    </RForm>
  );
};

export default AdminSettings;
