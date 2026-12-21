export type NotificationChannelPrefs = {
  inApp: boolean;
  sms: boolean;
};

export type NotificationEventSetting = {
  eventKey: string;
  label: string;
  channels: NotificationChannelPrefs;
};

export type NotificationCategorySetting = {
  category: string;
  label: string;
  events: NotificationEventSetting[];
};

export type NotificationSettingsData = {
  categories?: NotificationCategorySetting[];
};

export type UpdateNotificationSettingsBody = {
  events: Array<{
    eventKey: string;
    channels: NotificationChannelPrefs;
  }>;
};
