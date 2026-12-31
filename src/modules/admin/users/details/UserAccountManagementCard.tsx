"use client";

import { IconUser, IconUserBlock } from "icons";
import Button from "st/components/Button";

type RoleOption = {
  id: string;
  label: string;
};

type Props = {
  accountStatus?: string | null;
  hasProductAccess?: boolean;
  role?: string | null;
  roleOptions: RoleOption[];
  canChangeRole?: boolean;
  isPending?: boolean;
  onBlock?: () => void;
  onUnblock?: () => void;
  onChangeRole?: () => void;
};

const accountStatusLabel = (status?: string | null) => {
  if (status === "active") return "فعال";
  if (status === "blocked") return "مسدود";
  return status || "—";
};

const productAccessLabel = (hasAccess?: boolean) => {
  if (hasAccess == null) return "—";
  return hasAccess ? "مجاز" : "غیرمجاز";
};

const UserAccountManagementCard = ({
  accountStatus,
  hasProductAccess,
  role,
  roleOptions,
  canChangeRole,
  isPending,
  onBlock,
  onUnblock,
  onChangeRole,
}: Props) => {
  const isActive = accountStatus === "active";
  const roleLabel =
    roleOptions.find((option) => option.id === role)?.label || role || "—";

  return (
    <div className="bg-surface-default rounded-12r border-border-subtle flex h-fit flex-col border">
      <div className="border-border-subtle p-16x border-b">
        <h6 className="heading-b6">مدیریت حساب</h6>
      </div>
      <div className="gap-16x p-16x flex flex-col">
        <div className="gap-8x flex items-center justify-between">
          <span className="body-base text-font-neutral">وضعیت حساب</span>
          <span className="body-base text-font-neutral">
            {accountStatusLabel(accountStatus)}
          </span>
        </div>
        <div className="gap-8x flex items-center justify-between">
          <span className="body-base text-font-neutral">دسترسی به محصول</span>
          <span className="body-base text-font-neutral">
            {productAccessLabel(hasProductAccess)}
          </span>
        </div>
        <div className="gap-8x flex items-center justify-between">
          <span className="body-base text-font-neutral">نقش حساب</span>
          <span className="body-base text-font-neutral">{roleLabel}</span>
        </div>
        <div className="gap-8x flex">
          {canChangeRole && (
            <Button
              variant="outlined"
              className="min-w-0 flex-1"
              onPress={onChangeRole}
              isDisabled={!onChangeRole}
            >
              تغییر نقش
            </Button>
          )}
          {isActive ? (
            <Button
              color="error"
              className="min-w-0 flex-1"
              iconLeft={<IconUserBlock />}
              onPress={onBlock}
              isDisabled={!onBlock}
            >
              مسدودسازی کاربر
            </Button>
          ) : (
            <Button
              color="success"
              className="min-w-0 flex-1"
              iconLeft={<IconUser />}
              onPress={onUnblock}
              isPending={isPending}
              isDisabled={!onUnblock}
            >
              رفع مسدودی کاربر
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};

export default UserAccountManagementCard;
