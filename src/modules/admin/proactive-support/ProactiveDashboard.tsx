"use client";

import { IconHandHeart } from "icons";
import { useRouter } from "next/navigation";
import LoadingSpinner from "st/components/LoadingSpinner";
import { GetApi } from "st/constants/api";
import { AllTab } from "st/constants/tabular";
import { useModalRef } from "st/hooks/ModalRef";
import { useApiQuery } from "st/hooks/useApi";
import { formatRelativeTime } from "./formatRelativeTime";
import ProactiveGroupCards from "./ProactiveGroupCards";
import ProactiveGroupCategoriesModal from "./ProactiveGroupCategoriesModal";
import ProactiveListItem from "./ProactiveListItem";
import ProactiveTextAction from "./ProactiveTextAction";
import ProactiveWidgetCard from "./ProactiveWidgetCard";
import type {
  ProactiveDashboardData,
  ProactiveDashboardGroup,
  ProactiveDashboardResponse,
} from "./proactiveSupport.types";

const emptyData: ProactiveDashboardData = {
  groups: [],
  latestSignals: [],
  latestErrors: [],
  grouped: [],
};

const ProactiveDashboard = () => {
  const { push } = useRouter();
  const groupModalRef = useModalRef();
  const { data, isLoading, isError } =
    useApiQuery<ProactiveDashboardResponse>({
      url: GetApi.adminProactiveSupportDashboard.url,
      queryKey: GetApi.adminProactiveSupportDashboard.key,
      hasToast: false,
    });

  const openGroup = (group: ProactiveDashboardGroup) => {
    groupModalRef.current.open({ code: group.code, title: group.title });
  };

  if (isLoading) return <LoadingSpinner />;

  if (isError) {
    return (
      <div className="p-16x">
        <p className="body-base text-font-error">
          دریافت اطلاعات نگاه فوری با خطا مواجه شد.
        </p>
      </div>
    );
  }

  const dashboard = data?.data ?? emptyData;

  return (
    <div className="p-16x gap-16x grid">
      <div className="gap-8x flex flex-col">
        <div className="gap-8x flex items-center">
          <IconHandHeart />
          <span className="heading-b5">پشتیبانی پیش‌دستانه</span>
        </div>
        <p className="body-base text-font-neutral">
          موارد بحرانی یا نیازمند بررسی در پنل کاربر را بررسی و برای آن راه‌حل
          ارائه دهید
        </p>
      </div>

      <ProactiveGroupCards
        groups={dashboard.groups}
        onOpenGroup={openGroup}
      />
      <ProactiveGroupCategoriesModal ref={groupModalRef} />

      <div className="gap-16x grid grid-cols-1 lg:grid-cols-2">
        <ProactiveWidgetCard
          label="مدیریت سیگنال‌ها"
          title="آخرین سیگنال‌ها"
          subtitle="آخرین سیگنال‌های ثبت شده در پلتفرم"
          accent="success"
          onViewAll={() => push(AllTab.adminProactiveSupportSignals.link)}
        >
          {dashboard.latestSignals.length === 0 ? (
            <p className="body-base text-font-neutral py-12x">
              سیگنالی ثبت نشده است.
            </p>
          ) : (
            dashboard.latestSignals.map((signal) => (
              <ProactiveListItem
                key={signal.id}
                accent="success"
                title={signal.title}
                meta={
                  <>
                    <span>
                      نوع: {signal.groupTitle || signal.codeTitle}
                    </span>
                    {(signal.workspaceName || signal.userName) && (
                      <span>
                        کاربر: {signal.workspaceName || signal.userName}
                      </span>
                    )}
                    <span>
                      تاریخ:{" "}
                      {formatRelativeTime(signal.lastSeenAt || signal.openedAt)}
                    </span>
                  </>
                }
                action={<ProactiveTextAction>مشاهده جزئیات</ProactiveTextAction>}
              />
            ))
          )}
        </ProactiveWidgetCard>

        <ProactiveWidgetCard
          label="خطاها"
          title="خطاهای دریافت شده از فعالیت‌ها"
          subtitle="مشاهده آخرین خطاهای ثبت شده در فعالیت‌های سیستم"
          accent="error"
          onViewAll={() => push(AllTab.adminProactiveSupportErrors.link)}
        >
          {dashboard.latestErrors.length === 0 ? (
            <p className="body-base text-font-neutral py-12x">
              خطایی ثبت نشده است.
            </p>
          ) : (
            dashboard.latestErrors.map((error) => (
              <ProactiveListItem
                key={error.id}
                accent="error"
                title={error.title}
                meta={
                  <>
                    <span>
                      تعداد کاربران: {String(error.affectedUserCount)} کاربر
                    </span>
                    <span>
                      آخرین به‌روزرسانی:{" "}
                      {formatRelativeTime(error.lastOccurredAt)}
                    </span>
                  </>
                }
                action={
                  <ProactiveTextAction>مشاهده کاربران</ProactiveTextAction>
                }
              />
            ))
          )}
        </ProactiveWidgetCard>
      </div>

      <ProactiveWidgetCard
        label="بررسی گروهی"
        title="مشکلات مشترک کاربران"
        subtitle="خطاهای مشابه را کنار هم بررسی کنید؛ ممکن است مشکل از نرم‌افزار باشد."
        accent="info"
      >
        {dashboard.grouped.length === 0 ? (
          <p className="body-base text-font-neutral py-12x">
            مورد پرتکراری ثبت نشده است.
          </p>
        ) : (
          dashboard.grouped.map((item) => (
            <ProactiveListItem
              key={`${item.kind}-${item.ref}`}
              accent={item.kind === "signal" ? "success" : "error"}
              title={item.title}
              meta={
                <>
                  <span>
                    تعداد کاربران: {String(item.affectedCount)} کاربر
                  </span>
                  <span>
                    آخرین به‌روزرسانی: {formatRelativeTime(item.lastAt)}
                  </span>
                </>
              }
              action={
                <ProactiveTextAction>مشاهده کاربران</ProactiveTextAction>
              }
            />
          ))
        )}
      </ProactiveWidgetCard>
    </div>
  );
};

export default ProactiveDashboard;
