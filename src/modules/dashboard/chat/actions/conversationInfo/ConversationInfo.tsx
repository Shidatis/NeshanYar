"use client";
import Button from "st/components/Button";
import { useModalRef } from "st/hooks/ModalRef";
import ConverastionInfoModal from "./ConverastionInfoModal";
import { IconInfoCircle } from "icons";
import type { ConversationInfoData } from "@/modules/dashboard/chat/types/chat";

interface Props {
  data: ConversationInfoData;
  onTogglePanel: () => void; // دسکتاپ: پنل کناری را باز/بسته می‌کند
}

const ConversationInfo = ({ data, onTogglePanel }: Props) => {
  const ref = useModalRef();

  const handlePress = () => {
    // 1024 را با breakpoint واقعی lg پروژه یکی کنید
    const isDesktop = window.matchMedia("(min-width: 1024px)").matches;
    if (isDesktop) onTogglePanel();
    else ref.current.open();
  };

  return (
    <>
      <Button
        size="lg"
        onPress={handlePress}
        color="ghost"
        icon={<IconInfoCircle />}
        iconOnly
      />
      <ConverastionInfoModal ref={ref} data={data} />
    </>
  );
};

export default ConversationInfo;
