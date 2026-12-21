"use client";

import ChangePasswordForm from "./ChangePasswordForm";
import ConnectedSessions from "./ConnectedSessions";

type Props = {
  enabled?: boolean;
};

const AccountSecurity = ({ enabled = true }: Props) => (
  <div className="gap-16x grid min-w-0">
    <div className="gap-8x flex min-w-0 flex-col">
      <h2 className="heading-b6">امنیت حساب</h2>
      <p className="body-base">
        رمز عبور و دستگاه‌های متصل به حساب خود را مدیریت کنید.
      </p>
    </div>
    <ChangePasswordForm />
    <ConnectedSessions enabled={enabled} />
  </div>
);

export default AccountSecurity;
