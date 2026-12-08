import { IconUser, IconUserBlock } from "icons";
import Button from "st/components/Button";

type Props = {
  accountStatus?: string | null;
  isPending?: boolean;
  onBlock?: () => void;
  onUnblock?: () => void;
};

const accountStatusLabel = (status?: string | null) => {
  if (status === "active") return "فعال";
  if (status === "blocked") return "مسدود";
  return status || "—";
};

const UserAccountManagementCard = ({
  accountStatus,
  isPending,
  onBlock,
  onUnblock,
}: Props) => {
  const isActive = accountStatus === "active";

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
            {isActive ? "مجاز" : "غیرمجاز"}
          </span>
        </div>
        {isActive ? (
          <Button
            color="error"
            className="w-full"
            iconLeft={<IconUserBlock />}
            onPress={onBlock}
            isDisabled={!onBlock}
          >
            مسدودسازی کاربر
          </Button>
        ) : (
          <Button
            color="success"
            className="w-full"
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
  );
};

export default UserAccountManagementCard;
