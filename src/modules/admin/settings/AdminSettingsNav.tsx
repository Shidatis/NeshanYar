import { cn } from "st/utils/utils";

export type AdminSettingsSectionId =
  | "general"
  | "website"
  | "product"
  | "limits"
  | "announcements";

const SETTINGS_SECTIONS: {
  id: AdminSettingsSectionId;
  label: string;
  isAvailable: boolean;
}[] = [
  { id: "general", label: "اطلاعات عمومی", isAvailable: true },
  { id: "website", label: "تنظیمات وب‌سایت", isAvailable: true },
  { id: "product", label: "تنظیمات محصول", isAvailable: true },
  { id: "limits", label: "تنظیمات محدودیت‌ها", isAvailable: true },
  { id: "announcements", label: "اعلان‌ها و پیام‌ها", isAvailable: false },
];

type AdminSettingsNavProps = {
  value: AdminSettingsSectionId;
  onChange: (id: AdminSettingsSectionId) => void;
};

const AdminSettingsNav = ({ value, onChange }: AdminSettingsNavProps) => (
  <nav
    aria-label="بخش‌های تنظیمات"
    className="bg-surface-default rounded-12r p-12x w-full shrink-0 lg:w-56"
  >
    <ul className="gap-8x flex flex-col">
      {SETTINGS_SECTIONS.map(({ id, label, isAvailable }) => {
        const isActive = id === value;
        return (
          <li key={id}>
            <button
              type="button"
              disabled={!isAvailable}
              aria-current={isActive ? "page" : undefined}
              onClick={() => onChange(id)}
              className={cn(
                "body-base rounded-8r p-12x w-full text-center transition-colors",
                isAvailable
                  ? "cursor-pointer"
                  : "cursor-not-allowed opacity-50",
                isActive
                  ? "bg-primary-500 text-font-inverse"
                  : "text-font-default hover:bg-surface-brandSubtle",
              )}
            >
              {label}
            </button>
          </li>
        );
      })}
    </ul>
  </nav>
);

export default AdminSettingsNav;
