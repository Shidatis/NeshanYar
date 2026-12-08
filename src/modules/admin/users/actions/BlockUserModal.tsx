"use client";

import { IconUserBlock } from "icons";
import { useState } from "react";
import Button from "st/components/Button";
import Checkbox from "st/components/Form/Checkbox";
import { ResponsiveModal } from "st/components/Modal";
import { GetApi, SendApi } from "st/constants/api";
import { ModalRefType, useModalController } from "st/hooks/ModalRef";
import { useApiMutation } from "st/hooks/useApi";

export type BlockUserModalPayload = {
  id: string;
};

type Props = {
  ref: ModalRefType;
};

const BlockUserModal = ({ ref }: Props) => {
  const [acknowledged, setAcknowledged] = useState(false);

  const { isOpen, close, payload } = useModalController<BlockUserModalPayload>({
    ref,
    onOpen: () => setAcknowledged(false),
    onClose: () => setAcknowledged(false),
  });

  const handleOpenChange = (open: boolean) => {
    if (!open) close();
  };

  const { mutate: blockUser, isPending } = useApiMutation({
    url: "",
    invalidateQueries: payload?.id
      ? [GetApi.adminUsers.key, GetApi.adminUserDetail.key(payload.id)]
      : [GetApi.adminUsers.key],
    method: "POST",
    onSuccess: () => {
      close();
    },
  });

  const handleBlock = () => {
    if (!acknowledged || !payload?.id || isPending) return;
    blockUser(undefined, SendApi.adminBlockUser(payload.id));
  };

  return (
    <ResponsiveModal
      isOpen={isOpen}
      onOpenChange={handleOpenChange}
      modalClassName="max-w-[600px]"
      modalName="مسدودسازی حساب کاربر"
    >
      <div className="gap-24x flex flex-col">
        <div className="pb-12x border-border-subtle gap-16x flex flex-col items-center border-b border-dashed text-center sm:flex-row sm:items-start sm:border-0 sm:pb-0 sm:text-start">
          <span className="border-border-error text-font-error rounded-10r p-8x flex shrink-0 items-center justify-center border">
            <IconUserBlock width={32} height={32} />
          </span>
          <div className="gap-8x flex flex-col">
            <h5 className="heading-b5 text-font-default">
              آیا از مسدودسازی حساب کاربر اطمینان دارید؟
            </h5>
            <p className="body-base text-font-neutral">
              در صورت مسدودسازی حساب، کاربر محدود شده و امکان استفاده از
              قابلیت‌های افزودن مشتری، فرصت فروش و پروژه‌ها را ندارد.
            </p>
          </div>
        </div>

        <div className="bg-surface-subtle rounded-12r p-16x">
          <Checkbox
            admin
            label="تایید می‌کنم که تمام عواقب این اقدام را می‌پذیرم."
            value={acknowledged}
            onChange={setAcknowledged}
            className="w-full"
            labelClassName="w-full"
          />
        </div>

        <div className="pt-12x gap-16x border-border-subtle flex flex-col-reverse border-t border-dashed sm:flex-row">
          <Button color="ghost" className="w-full" onPress={() => close()}>
            لغو و بازگشت
          </Button>
          <Button
            color="error"
            className="w-full"
            isDisabled={!acknowledged}
            isPending={isPending}
            onPress={handleBlock}
          >
            مسدودسازی حساب
          </Button>
        </div>
      </div>
    </ResponsiveModal>
  );
};

export default BlockUserModal;
