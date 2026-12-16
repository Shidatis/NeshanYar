"use client";

import ModalHeader from "@/components/modals/ModalHeader";
import { useRouter } from "next/navigation";
import { useState } from "react";
import Button from "st/components/Button";
import { ResponsiveModal } from "st/components/Modal";
import LoadingSpinner from "st/components/LoadingSpinner";
import { SearchBar } from "st/components/Table";
import { GetApi } from "st/constants/api";
import { AllTab } from "st/constants/tabular";
import { ModalRefType, useModalController } from "st/hooks/ModalRef";
import { useApiQuery } from "st/hooks/useApi";
import { toSearchParamsFull } from "st/lib/api";
import ProactiveTextAction from "./ProactiveTextAction";
import type {
  ProactiveGroupCategory,
  ProactiveGroupDetailResponse,
  ProactiveGroupModalPayload,
} from "./proactiveSupport.types";

const ProactiveGroupCategoriesModal = ({ ref }: { ref: ModalRefType }) => {
  const { push } = useRouter();
  const [search, setSearch] = useState<string | undefined>();
  const { isOpen, setIsOpen, payload } =
    useModalController<ProactiveGroupModalPayload>({
      ref,
      onClose: () => setSearch(undefined),
    });

  const groupCode = payload?.code ?? "";
  const trimmedSearch = search?.trim() || undefined;

  const { data, isLoading, isError, refetch } =
    useApiQuery<ProactiveGroupDetailResponse>({
      url: GetApi.adminProactiveSupportGroup.url(groupCode),
      queryKey: GetApi.adminProactiveSupportGroup.key(groupCode),
      params: trimmedSearch ? { search: trimmedSearch } : undefined,
      queryOptions: { enabled: isOpen && !!groupCode },
      hasToast: false,
    });

  const detail = data?.data;
  const title = detail?.title || payload?.title || "دسته‌بندی‌ها";
  const categories = detail?.categories ?? [];

  const handleOpenChange = (open: boolean) => {
    setIsOpen(open);
  };

  const openCategorySignals = (category: ProactiveGroupCategory) => {
    if (!detail?.code) return;
    handleOpenChange(false);
    push(
      `${AllTab.adminProactiveSupportSignals.link}${toSearchParamsFull({
        f_group: detail.code,
        f_code: category.code,
        f_sort: "newest",
        groupTitle: detail.title,
        codeTitle: category.title,
      })}`,
    );
  };

  return (
    <ResponsiveModal
      isOpen={isOpen}
      onOpenChange={handleOpenChange}
      modalName="proactive-support-group-categories"
      desktopModalClassName="w-full max-w-[800px]"
    >
      <div className="gap-24x flex flex-col">
        <ModalHeader
          title={title}
          description="دسته موردنظر را انتخاب کنید تا فقط سیگنال‌های مرتبط را بررسی کنید."
          onOpenChange={handleOpenChange}
        />

        {!isOpen ? null : isLoading ? (
          <LoadingSpinner />
        ) : isError || !detail ? (
          <div className="gap-8x flex flex-col">
            <p role="alert" className="body-base text-font-error">
              دریافت دسته‌بندی‌ها با خطا مواجه شد.
            </p>
            <Button onPress={() => refetch()}>تلاش دوباره</Button>
          </div>
        ) : (
          <>
            <div className="gap-12x grid grid-cols-1 sm:grid-cols-3">
              <div className="bg-surface-brandSubtle p-16x gap-4x flex flex-col rounded-12r">
                <span className="heading-b6 text-font-brand">
                  {String(detail.urgentCount)} سیگنال
                </span>
                <span className="caption-md text-font-neutral">مورد فوری</span>
              </div>
              <div className="bg-surface-brandSubtle p-16x gap-4x flex flex-col rounded-12r">
                <span className="heading-b6 text-font-brand">
                  {String(detail.newCount)} سیگنال
                </span>
                <span className="caption-md text-font-neutral">
                  مورد جدید (۱ ساعت گذشته)
                </span>
              </div>
              <div className="bg-surface-brandSubtle p-16x gap-4x flex flex-col rounded-12r">
                <span className="heading-b6 text-font-brand">
                  {String(detail.total)} سیگنال
                </span>
                <span className="caption-md text-font-neutral">همه موارد</span>
              </div>
            </div>

            <div className="gap-12x flex flex-col">
              <h3 className="heading-6 text-font-default">
                {String(categories.length)} دسته‌بندی
              </h3>
              <SearchBar
                search={search}
                onSearchChange={setSearch}
                searchPlaceHolder="جستجو براساس عنوان دسته‌بندی..."
                className="w-full min-w-0"
                clear
              />
              {categories.length === 0 ? (
                <p className="body-base text-font-neutral">
                  دسته‌بندی‌ای یافت نشد.
                </p>
              ) : (
                <div className="gap-12x grid grid-cols-1 md:grid-cols-2">
                  {categories.map((category) => (
                    <div
                      key={category.code}
                      className="border-border-subtle bg-surface-default p-16x gap-12x flex flex-col rounded-12r border"
                    >
                      <div className="gap-8x flex items-start justify-between">
                        <span className="body-base text-font-default font-medium">
                          {category.title}
                        </span>
                        <span className="caption-md text-font-neutral shrink-0">
                          {String(category.openCount)} مورد ثبت شده
                        </span>
                      </div>
                      <div className="self-start">
                        <ProactiveTextAction
                          onPress={() => openCategorySignals(category)}
                        >
                          مشاهده سیگنال‌ها
                        </ProactiveTextAction>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}

        <div className="pt-12x border-border-subtle flex border-t border-dashed sm:justify-end">
          <Button
            variant="outlined"
            color="ghost"
            className="w-full sm:w-fit"
            onPress={() => handleOpenChange(false)}
          >
            بستن
          </Button>
        </div>
      </div>
    </ResponsiveModal>
  );
};

export default ProactiveGroupCategoriesModal;
