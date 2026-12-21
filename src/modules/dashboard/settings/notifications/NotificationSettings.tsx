"use client";

import { IconInfoCircle } from "icons";
import { useEffect, useState } from "react";
import type { Key } from "react-stately";
import Checkbox from "st/components/Form/Checkbox";
import LoadingSpinner from "st/components/LoadingSpinner";
import RFilledTabs from "st/components/Tab/RFilledTabs";
import { GetApi } from "st/constants/api";
import { useApiMutation, useApiQuery } from "st/hooks/useApi";
import type {
  NotificationChannelPrefs,
  NotificationEventSetting,
  NotificationSettingsData,
  UpdateNotificationSettingsBody,
} from "./notificationSettings.types";

type Props = {
  enabled?: boolean;
};

const CHANNELS = [
  { key: "inApp", label: "اعلان داخل برنامه" },
  { key: "sms", label: "پیامک" },
] as const satisfies ReadonlyArray<{
  key: keyof NotificationChannelPrefs;
  label: string;
}>;

const EventCard = ({
  event,
  isPending,
  onChange,
}: {
  event: NotificationEventSetting;
  isPending: boolean;
  onChange: (channels: NotificationChannelPrefs) => void;
}) => {
  const allChecked = CHANNELS.every(({ key }) => event.channels[key]);

  return (
    <div className="border-border-subtle rounded-12r p-16x gap-16x bg-surface-default flex w-full flex-col border">
      <h3 className="heading-6">{event.label}</h3>
      <div className="gap-12x sm:gap-16x bg-surface-defaultWhite p-12x flex w-full flex-col sm:flex-row sm:items-center">
        <Checkbox
          className="w-full sm:flex-1"
          label="همه موارد"
          value={allChecked}
          isDisabled={isPending}
          onChange={(checked) =>
            onChange({
              inApp: checked,
              sms: checked,
            })
          }
        />
        {CHANNELS.map(({ key, label }) => (
          <Checkbox
            key={key}
            className="w-full sm:flex-1"
            label={label}
            value={event.channels[key]}
            isDisabled={isPending}
            onChange={(checked) =>
              onChange({
                ...event.channels,
                [key]: checked,
              })
            }
          />
        ))}
      </div>
    </div>
  );
};

const NotificationSettings = ({ enabled = true }: Props) => {
  const { data, isLoading } = useApiQuery<{ data?: NotificationSettingsData }>({
    url: GetApi.settingsNotifications.url,
    queryKey: GetApi.settingsNotifications.key,
    queryOptions: { enabled },
  });

  const categories = data?.data?.categories ?? [];
  const [selectedCategory, setSelectedCategory] = useState<Key | null>(null);
  const [draftByEventKey, setDraftByEventKey] = useState<
    Record<string, NotificationChannelPrefs>
  >({});

  useEffect(() => {
    const nextCategories = data?.data?.categories;
    if (!nextCategories?.length) return;
    const nextDraft: Record<string, NotificationChannelPrefs> = {};
    for (const category of nextCategories) {
      for (const event of category.events) {
        nextDraft[event.eventKey] = { ...event.channels };
      }
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setDraftByEventKey(nextDraft);
  }, [data]);

  const { mutate: updateNotifications, isPending } = useApiMutation<
    unknown,
    UpdateNotificationSettingsBody
  >({
    url: GetApi.settingsNotifications.url,
    method: "PUT",
    invalidateQueries: [GetApi.settingsNotifications.key],
  });

  const handleChannelsChange = (
    eventKey: string,
    channels: NotificationChannelPrefs,
  ) => {
    setDraftByEventKey((prev) => ({ ...prev, [eventKey]: channels }));
    updateNotifications({
      events: [{ eventKey, channels }],
    });
  };

  if (isLoading)
    return <LoadingSpinner fullPage={false} className="min-h-60 w-full" />;

  if (!categories.length) {
    return (
      <p className="body-base text-font-neutral">
        تنظیمات اعلان برای نمایش وجود ندارد.
      </p>
    );
  }

  const selectedKey =
    selectedCategory != null &&
    categories.some((item) => item.category === String(selectedCategory))
      ? selectedCategory
      : categories[0].category;

  return (
    <div className="gap-16x grid min-w-0">
      <div className="gap-8x flex min-w-0 flex-col">
        <h2 className="heading-b6">تنظیمات اعلانات</h2>
        <p className="body-base">
          می‌توانید از این بخش تنظیمات مربوط به اعلان‌ها را شخصی‌سازی کنید.
        </p>
      </div>

      <RFilledTabs
        ariaLabel="دسته‌بندی اعلان‌ها"
        value={selectedKey}
        onSelectChange={setSelectedCategory}
        tabListClassName="w-full xl:max-w-55 xl:shrink-0 flex flex-row items-center gap-8x p-8x rounded-8r xl:flex-col"
        tabClassName="rounded-8r px-16x py-8x w-full flex-1 xl:flex-none justify-center text-center [&>span]:w-full [&>span]:items-center [&>span]:text-center"
        className="gap-16x flex w-full flex-col xl:flex-row xl:items-start"
        tabPanelClassName="gap-16x flex min-w-0 w-full flex-1 flex-col"
        items={categories.map((category) => ({
          id: category.category,
          label: category.label,
          render: (
            <>
              <div className="bg-surface-accentSubtle text-font-default rounded-12r p-16x w-full">
                <p className="body-base text-font-accent">
                  از این بخش می‌توانید موارد مربوط به اعلان‌های تابلویار را برای
                  خود شخصی‌سازی کنید.
                </p>
              </div>
              <div className="gap-16x flex w-full flex-col">
                {category.events.map((event) => {
                  const channels =
                    draftByEventKey[event.eventKey] ?? event.channels;
                  return (
                    <EventCard
                      key={event.eventKey}
                      event={{ ...event, channels }}
                      isPending={isPending}
                      onChange={(next) =>
                        handleChannelsChange(event.eventKey, next)
                      }
                    />
                  );
                })}
              </div>
            </>
          ),
        }))}
      />
    </div>
  );
};

export default NotificationSettings;
