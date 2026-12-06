"use client";
import Button from "st/components/Button";
import { useModalRef } from "st/hooks/ModalRef";
import ConverastionInfoModal from "./ConverastionInfoModal";
import { IconInfoCircle } from "icons";

interface Props {
  onTogglePanel?: () => void; // دسکتاپ: پنل کناری را باز/بسته می‌کند
  // related: Related;
}

const ConversationInfo = ({ onTogglePanel }: Props) => {
  const ref = useModalRef();

  const handlePress = () => {
    // 1024 را با breakpoint واقعی lg پروژه یکی کنید
    const isDesktop = window.matchMedia("(min-width: 1024px)").matches;
    if (isDesktop && onTogglePanel) onTogglePanel();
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
        variant="outlined"
      />
      <ConverastionInfoModal ref={ref} />
    </>
  );
};

export default ConversationInfo;
