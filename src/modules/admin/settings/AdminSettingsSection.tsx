import type { PropsWithChildren } from "react";

interface AdminSettingsSectionProps extends PropsWithChildren {
  title: string;
  description: string;
}

const AdminSettingsSection = ({
  title,
  description,
  children,
}: AdminSettingsSectionProps) => (
  <section className="bg-surface-defaultWhite rounded-12r border-border-subtle border">
    <header className="gap-4x p-16x border-border-subtle flex flex-col border-b">
      <h2 className="heading-b6">{title}</h2>
      <p className="body-base text-font-neutral">{description}</p>
    </header>
    <div className="gap-16x p-16x grid grid-cols-1 sm:grid-cols-2">
      {children}
    </div>
  </section>
);

export default AdminSettingsSection;
