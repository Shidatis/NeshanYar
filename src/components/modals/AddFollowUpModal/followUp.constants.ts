import type {
  SalesOpActionRelatedType,
  SalesOpActionType,
} from "@/modules/dashboard/opportunity/opportunity.types";
import type { IBadgeColor } from "st/components/Badge";
import type { ComboOption } from "st/components/Form/Combobox/Combobox";

export type FollowUpTypeId = SalesOpActionType;

export type FollowUpTypeOption = ComboOption & {
  id: FollowUpTypeId;
  color: IBadgeColor;
};

export const FOLLOW_UP_TYPES: FollowUpTypeOption[] = [
  { id: "designs", label: "طراحی‌ها", color: "primary" },
  { id: "proformas", label: "پیش‌فاکتورها", color: "neutral" },
  { id: "satisfaction", label: "رضایت", color: "accent" },
  { id: "conversations", label: "مکالمات ثبت‌شده", color: "info" },
  { id: "loan", label: "وام", color: "warning" },
  { id: "customer_negotiation", label: "مذاکره با مشتری", color: "secondary" },
];

export const getFollowUpType = (id?: FollowUpTypeId | null) =>
  FOLLOW_UP_TYPES.find((t) => t.id === id);

export const RELATED_FIELD: Record<
  SalesOpActionRelatedType,
  { label: string; placeholder: string }
> = {
  designs: {
    label: "انتخاب از بین طرح‌ها",
    placeholder: "طرح مرتبط را انتخاب کنید",
  },
  proformas: {
    label: "انتخاب از بین پیش‌فاکتورها",
    placeholder: "پیش‌فاکتور مرتبط را انتخاب کنید",
  },
};

const REMINDER_OPTIONS: ComboOption[] = [
  { id: 15, label: `15 دقیقه` },
  { id: 30, label: `30 دقیقه` },
  { id: 60, label: `60 دقیقه` },
  { id: 120, label: `120 دقیقه` },
  { id: 1440, label: "یک روز" },
];

const FALLBACK_REMINDER_MINUTES = 60;

export const getReminderOptions = (
  defaultMinutes: number = FALLBACK_REMINDER_MINUTES,
): ComboOption[] => {
  const options = REMINDER_OPTIONS.some((o) => o.id === defaultMinutes)
    ? REMINDER_OPTIONS
    : [
        ...REMINDER_OPTIONS,
        {
          id: defaultMinutes,
          label: `${defaultMinutes} دقیقه`,
        },
      ].sort((a, b) => Number(a.id) - Number(b.id));

  return options.map((o) =>
    o.id === defaultMinutes
      ? {
          ...o,
          label: `${o.label} ( پیش‌فرض )`,
          isDefault: true,
        }
      : o,
  );
};
