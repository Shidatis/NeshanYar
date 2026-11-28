"use client";
import type { ConversationInfoData } from "@/modules/dashboard/chat/types/chat";
import { useMediaQuery } from "st/hooks/useMediaQuery";
import DesktopTabletLayout from "./layouts/DesktopTabletLayout";

const infoData: ConversationInfoData = {
  subject: "فرصت فروش مرتبط به خرید تابلو",
  customerPhone: "۰۹۱۱۲۳۴۵۶۷۸",
  opportunity: { title: "تابلوسردر آریا", stage: "ارزیابی و جذب" },
  files: [{ id: "1", name: "Designfile.svg", size: "۳۸۹ Kb" }],
};

const Chatroom = () => {
  const isMobile = useMediaQuery("(max-width:768px");
  // const modalRef = useModalRef();
  // const [isPanelOpen, setIsPanelOpen] = useState(true);

  // const handleInfoPress = () => {
  //   const isDesktop = window.matchMedia("(min-width: 1024px)").matches;
  //   if (isDesktop)
  //     setIsPanelOpen((v) => !v); // دسکتاپ: پنل
  //   else modalRef.current.open(); // بقیه: مودال
  // };

  return (
    <>{isMobile ? <p>hi</p> : <DesktopTabletLayout infoData={infoData} />}</>
  );
};

export default Chatroom;
