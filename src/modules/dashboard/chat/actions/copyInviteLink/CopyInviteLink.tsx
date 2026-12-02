"use client";

import { IconClose } from "icons";
import { useForm } from "react-hook-form";
import Button from "st/components/Button";
import RField from "st/components/Form/RField";
import RForm from "st/components/Form/RForm";
import TextInput from "st/components/Form/TextInput";
import { useToast } from "st/hooks/useToast";

type CopyInviteLinkForm = {
  chatLink: string;
};

type Props = {
  link: string;
  onClose: () => void;
};

export function CopyInviteLink({ link, onClose }: Props) {
  const { showToast } = useToast();
  const methods = useForm<CopyInviteLinkForm>({
    defaultValues: { chatLink: link },
  });

  const copyButton = (
    <Button
      size="sm"
      onPress={() => {
        navigator.clipboard.writeText(link);
        showToast({
          type: "success",
          content: "لینک با موفقیت کپی شد",
          hasClose: true,
          duration: 2000,
        });
        onClose();
      }}
    >
      کپی کردن لینک
    </Button>
  );

  return (
    <RForm
      methods={methods}
      onSubmit={onClose}
      className="gap-24x flex flex-col"
    >
      <div className="pb-12x border-border-default flex w-full flex-col items-start justify-between border-b border-dashed md:flex-row md:items-center md:border-0 md:pb-0">
        <h6 className="heading-b6 text-font-default">دعوت مشتری به گفتگو</h6>
        <Button
          shape="rounded"
          color="ghost"
          className="hidden md:block"
          onPress={onClose}
          iconLeft={<IconClose />}
          aria-label="بستن"
          iconOnly
        />
      </div>

      <p className="body-base text-font-default">
        لینک اختصاصی گفتگو را برای مشتری ارسال کنید.
      </p>

      <RField
        name="chatLink"
        Component={TextInput}
        size="sm"
        isReadOnly
        className=""
        Left={copyButton}
      />

      <div className="pt-12x border-border-subtle w-full border-t border-dashed">
        <Button size="lg" type="submit" color="ghost" className="w-full">
          لغو و بازگشت
        </Button>
      </div>
    </RForm>
  );
}
